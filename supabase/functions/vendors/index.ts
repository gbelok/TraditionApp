import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import Anthropic from "npm:@anthropic-ai/sdk@0.52.0";
import { createClient } from "jsr:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface VendorCategory {
  name: string;
  description: string;
  tips: string[];
  searchTerms: string[];
}

interface VendorRecommendations {
  categories: VendorCategory[];
  generalAdvice: string;
}

// Cache duration in milliseconds (24 hours)
const CACHE_DURATION_MS = 24 * 60 * 60 * 1000;

// Create a cache key from the request parameters
function createCacheKey(religion: string, eventType: string, vendorType?: string): string {
  return `${religion.toLowerCase()}_${eventType.toLowerCase()}_${(vendorType || 'all').toLowerCase()}`;
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { religion, eventType, vendorType, location, budget } = await req.json();

    if (!religion || !eventType) {
      return new Response(
        JSON.stringify({ success: false, error: "Religion and eventType are required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Initialize Supabase client for caching
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    let supabase = null;
    let cacheKey = "";

    if (supabaseUrl && supabaseKey) {
      supabase = createClient(supabaseUrl, supabaseKey);
      cacheKey = createCacheKey(religion, eventType, vendorType);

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
            console.log("Returning cached result for:", cacheKey);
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

    // Customize prompt based on vendor type
    const vendorFocus = vendorType
      ? `Focus specifically on ${vendorType.toLowerCase()} vendors and services.`
      : "Include 4-6 relevant vendor categories.";

    const prompt = `You are an expert wedding and event planner specializing in religious and cultural celebrations.

Please provide vendor recommendations for the following event:
- Religion/Tradition: ${religion}
- Event Type: ${eventType}
- Vendor Focus: ${vendorType || "All vendors"}
- Location: ${location || "Not specified"}
- Budget: ${budget || "Not specified"}

Provide your response as a JSON object with this exact structure:
{
  "categories": [
    {
      "name": "Category Name (e.g., Caterers)",
      "description": "Brief description of why this vendor type is important for this event",
      "tips": ["Tip 1", "Tip 2", "Tip 3"],
      "searchTerms": ["search term 1", "search term 2"]
    }
  ],
  "generalAdvice": "Overall advice for planning this type of event"
}

${vendorFocus} For example, for a Jewish wedding, make tips specific to the religious/cultural requirements (kosher options, traditional elements, etc.).

Return ONLY the JSON object, no additional text.`;

    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1024,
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

    // Parse the JSON response
    const recommendations: VendorRecommendations = JSON.parse(textContent.text);

    // Store in cache (upsert to handle both insert and update)
    if (supabase && cacheKey) {
      try {
        await supabase
          .from("vendor_cache")
          .upsert({
            cache_key: cacheKey,
            recommendations: recommendations,
            religion: religion,
            event_type: eventType,
            vendor_type: vendorType || null,
            created_at: new Date().toISOString(),
          }, { onConflict: "cache_key" });
        console.log("Cached new result for:", cacheKey);
      } catch (cacheError) {
        console.log("Failed to cache result:", cacheError);
      }
    }

    return new Response(
      JSON.stringify({ success: true, data: recommendations, cached: false }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Vendor recommendations error:", error);
    return new Response(
      JSON.stringify({ success: false, error: error.message || "Failed to get vendor recommendations" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
