import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import Anthropic from "npm:@anthropic-ai/sdk@0.52.0";
import { createClient } from "jsr:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface KetubahArtist {
  name: string;
  description: string;
  style: string;
  location: string;
  website: string;
  email: string;
  phone: string;
  priceRange: string;
  imageUrl: string;
}

interface KetubahResponse {
  artists: KetubahArtist[];
  generalInfo: string;
}

// Cache duration in milliseconds (24 hours)
const CACHE_DURATION_MS = 24 * 60 * 60 * 1000;

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { location, style, budget } = await req.json();

    // Initialize Supabase client for caching
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    let supabase = null;
    const cacheKey = `ketubah_${(location || 'any').toLowerCase()}_${(style || 'any').toLowerCase()}`;

    if (supabaseUrl && supabaseKey) {
      supabase = createClient(supabaseUrl, supabaseKey);

      // Check cache first
      try {
        const { data: cachedResult } = await supabase
          .from("vendor_cache")
          .select("recommendations, created_at")
          .eq("cache_key", cacheKey)
          .single();

        if (cachedResult) {
          const cacheAge = Date.now() - new Date(cachedResult.created_at).getTime();
          if (cacheAge < CACHE_DURATION_MS) {
            console.log("Returning cached ketubah artists for:", cacheKey);
            return new Response(
              JSON.stringify({ success: true, data: cachedResult.recommendations, cached: true }),
              { headers: { ...corsHeaders, "Content-Type": "application/json" } }
            );
          }
        }
      } catch (cacheError) {
        console.log("Cache lookup failed, proceeding without cache:", cacheError);
      }
    }

    const anthropic = new Anthropic();

    const prompt = `You are an expert on Jewish wedding traditions and Ketubah artists.

Please provide recommendations for Ketubah artists. Include a diverse mix of styles (traditional, modern, artistic, minimalist, etc.).

Search context:
- Location preference: ${location || "Any location (include artists who ship worldwide)"}
- Style preference: ${style || "All styles"}
- Budget: ${budget || "All price ranges"}

Provide your response as a JSON object with this exact structure:
{
  "artists": [
    {
      "name": "Artist Name",
      "description": "Brief description of their work and background",
      "style": "Their artistic style (e.g., Traditional, Modern, Watercolor, Papercut, etc.)",
      "location": "City, State/Country",
      "website": "https://example.com",
      "email": "artist@example.com",
      "phone": "+1-xxx-xxx-xxxx",
      "priceRange": "$XXX - $X,XXX",
      "imageUrl": "https://example.com/sample-ketubah.jpg"
    }
  ],
  "generalInfo": "Brief overview of what to consider when choosing a Ketubah artist"
}

Include 6-8 real, well-known Ketubah artists with accurate contact information where possible. For imageUrl, use placeholder URLs in the format "ketubah_[artistname]" as we'll replace these with actual images.

Return ONLY the JSON object, no additional text.`;

    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 2048,
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
    });

    // Extract the text content from the response
    const textContent = message.content.find((block) => block.type === "text");
    if (!textContent || textContent.type !== "text") {
      throw new Error("No text response from Claude");
    }

    // Parse the JSON response - handle potential markdown code blocks or extra text
    let jsonText = textContent.text.trim();

    // Remove markdown code blocks if present
    if (jsonText.startsWith("```json")) {
      jsonText = jsonText.slice(7);
    } else if (jsonText.startsWith("```")) {
      jsonText = jsonText.slice(3);
    }
    if (jsonText.endsWith("```")) {
      jsonText = jsonText.slice(0, -3);
    }
    jsonText = jsonText.trim();

    // Try to extract JSON object if there's extra text
    const jsonMatch = jsonText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      jsonText = jsonMatch[0];
    }

    let recommendations: KetubahResponse;
    try {
      recommendations = JSON.parse(jsonText);
    } catch (parseError) {
      console.error("Failed to parse JSON:", jsonText.substring(0, 500));
      throw new Error("Failed to parse Claude response as JSON");
    }

    // Fetch real images from database and merge with Claude response
    if (supabase) {
      try {
        const { data: artistImages } = await supabase
          .from("ketubah_artist_images")
          .select("artist_name, image_url");

        if (artistImages && artistImages.length > 0) {
          // Create a map for quick lookup (case-insensitive)
          const imageMap = new Map<string, string>();
          artistImages.forEach((img: { artist_name: string; image_url: string }) => {
            imageMap.set(img.artist_name.toLowerCase(), img.image_url);
          });

          // Update artist images with real URLs
          recommendations.artists = recommendations.artists.map((artist) => {
            // Try exact match first, then partial match
            const exactMatch = imageMap.get(artist.name.toLowerCase());
            if (exactMatch) {
              return { ...artist, imageUrl: exactMatch };
            }

            // Try partial match (artist name contains or is contained in db name)
            for (const [dbName, url] of imageMap) {
              if (artist.name.toLowerCase().includes(dbName) ||
                  dbName.includes(artist.name.toLowerCase())) {
                return { ...artist, imageUrl: url };
              }
            }

            return artist;
          });
        }
      } catch (imageError) {
        console.log("Failed to fetch artist images:", imageError);
      }
    }

    // Store in cache
    if (supabase && cacheKey) {
      try {
        await supabase
          .from("vendor_cache")
          .upsert({
            cache_key: cacheKey,
            recommendations: recommendations,
            religion: "judaism",
            event_type: "wedding",
            vendor_type: "ketubah",
            created_at: new Date().toISOString(),
          }, { onConflict: "cache_key" });
        console.log("Cached new ketubah artists for:", cacheKey);
      } catch (cacheError) {
        console.log("Failed to cache result:", cacheError);
      }
    }

    return new Response(
      JSON.stringify({ success: true, data: recommendations, cached: false }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Ketubah artists error:", error);
    return new Response(
      JSON.stringify({ success: false, error: error.message || "Failed to get Ketubah artist recommendations" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
