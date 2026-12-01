import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import Anthropic from "npm:@anthropic-ai/sdk@0.52.0";
import { createClient } from "jsr:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface Vendor {
  name: string;
  description: string;
  specialty: string;
  location: string;
  website: string;
  email: string;
  phone: string;
  priceRange: string;
  imageUrl: string;
}

interface VendorResponse {
  vendors: Vendor[];
  generalInfo: string;
}

// Cache duration in milliseconds (24 hours)
const CACHE_DURATION_MS = 24 * 60 * 60 * 1000;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { vendorType, religion, location, budget } = await req.json();

    if (!vendorType) {
      return new Response(
        JSON.stringify({ success: false, error: "vendorType is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    let supabase = null;
    const cacheKey = `vendor_${vendorType.toLowerCase()}_${(religion || 'any').toLowerCase()}_${(location || 'any').toLowerCase()}_${(budget || 'any').toLowerCase()}`;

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
            console.log("Returning cached vendors for:", cacheKey);
            return new Response(
              JSON.stringify({ success: true, data: cachedResult.recommendations, cached: true }),
              { headers: { ...corsHeaders, "Content-Type": "application/json" } }
            );
          }
        }
      } catch (cacheError) {
        console.log("Cache lookup failed:", cacheError);
      }
    }

    const anthropic = new Anthropic();

    // Build religion-specific context
    let religionContext = "";
    if (religion) {
      const religionLower = religion.toLowerCase();
      if (religionLower === "judaism") {
        if (vendorType.toLowerCase().includes("catering")) {
          religionContext = "Focus on kosher caterers and those experienced with Jewish wedding traditions.";
        } else if (vendorType.toLowerCase().includes("florist")) {
          religionContext = "Include florists experienced with chuppah decorations and Jewish wedding ceremonies.";
        } else {
          religionContext = "Prioritize vendors experienced with Jewish weddings and traditions.";
        }
      } else if (religionLower === "hinduism") {
        if (vendorType.toLowerCase().includes("catering")) {
          religionContext = "Focus on caterers offering vegetarian options and experienced with Indian/Hindu wedding cuisine.";
        } else if (vendorType.toLowerCase().includes("florist")) {
          religionContext = "Include florists experienced with mandap decorations and Hindu wedding ceremonies.";
        } else {
          religionContext = "Prioritize vendors experienced with Hindu weddings and traditions.";
        }
      } else if (religionLower === "islam") {
        if (vendorType.toLowerCase().includes("catering")) {
          religionContext = "Focus on halal caterers and those experienced with Islamic wedding traditions.";
        } else {
          religionContext = "Prioritize vendors experienced with Islamic weddings and traditions.";
        }
      } else if (religionLower === "christianity") {
        religionContext = "Include vendors experienced with Christian wedding ceremonies and traditions.";
      }
    }

    const prompt = `You are an expert wedding planner helping couples find the best ${vendorType} vendors for their wedding.

Please provide recommendations for ${vendorType} vendors/services.

Search context:
- Vendor Type: ${vendorType}
- Religion/Tradition: ${religion || "Any"}
- Location preference: ${location || "Any location"}
- Budget: ${budget || "All price ranges"}

${religionContext}

Provide your response as a JSON object with this exact structure:
{
  "vendors": [
    {
      "name": "Vendor/Business Name",
      "description": "Brief description of their services and what makes them special",
      "specialty": "Their main specialty (e.g., Kosher Catering, Organic Florals, etc.)",
      "location": "City, State/Country",
      "website": "https://example.com",
      "email": "contact@example.com",
      "phone": "+1-xxx-xxx-xxxx",
      "priceRange": "$XXX - $X,XXX or $$ rating",
      "imageUrl": "placeholder"
    }
  ],
  "generalInfo": "Brief tips for choosing a ${vendorType} vendor for weddings"
}

Include 6-8 reputable ${vendorType} vendors with realistic information. For well-known businesses, provide accurate contact details where possible.

Return ONLY the JSON object, no additional text.`;

    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 2048,
      messages: [{ role: "user", content: prompt }],
    });

    const textContent = message.content.find((block) => block.type === "text");
    if (!textContent || textContent.type !== "text") {
      throw new Error("No text response from Claude");
    }

    // Parse JSON response
    let jsonText = textContent.text.trim();
    if (jsonText.startsWith("```json")) jsonText = jsonText.slice(7);
    else if (jsonText.startsWith("```")) jsonText = jsonText.slice(3);
    if (jsonText.endsWith("```")) jsonText = jsonText.slice(0, -3);
    jsonText = jsonText.trim();

    const jsonMatch = jsonText.match(/\{[\s\S]*\}/);
    if (jsonMatch) jsonText = jsonMatch[0];

    let recommendations: VendorResponse;
    try {
      recommendations = JSON.parse(jsonText);
    } catch (parseError) {
      console.error("Failed to parse JSON:", jsonText.substring(0, 500));
      throw new Error("Failed to parse Claude response as JSON");
    }

    // Fetch vendor images from database
    if (supabase) {
      try {
        const { data: vendorImages } = await supabase
          .from("vendor_images")
          .select("vendor_name, image_url, vendor_type")
          .or(`vendor_type.eq.${vendorType.toLowerCase()},vendor_type.is.null`);

        if (vendorImages && vendorImages.length > 0) {
          const imageMap = new Map<string, string>();
          vendorImages.forEach((img: { vendor_name: string; image_url: string }) => {
            imageMap.set(img.vendor_name.toLowerCase(), img.image_url);
          });

          recommendations.vendors = recommendations.vendors.map((vendor) => {
            const exactMatch = imageMap.get(vendor.name.toLowerCase());
            if (exactMatch) return { ...vendor, imageUrl: exactMatch };

            for (const [dbName, url] of imageMap) {
              if (vendor.name.toLowerCase().includes(dbName) || dbName.includes(vendor.name.toLowerCase())) {
                return { ...vendor, imageUrl: url };
              }
            }
            return vendor;
          });
        }
      } catch (imageError) {
        console.log("Failed to fetch vendor images:", imageError);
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
            religion: religion || null,
            event_type: "wedding",
            vendor_type: vendorType.toLowerCase(),
            created_at: new Date().toISOString(),
          }, { onConflict: "cache_key" });
      } catch (cacheError) {
        console.log("Failed to cache result:", cacheError);
      }
    }

    return new Response(
      JSON.stringify({ success: true, data: recommendations, cached: false }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Vendor details error:", error);
    return new Response(
      JSON.stringify({ success: false, error: error.message || "Failed to get vendor recommendations" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
