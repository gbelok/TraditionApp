import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import Anthropic from "npm:@anthropic-ai/sdk@0.52.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { data, mediaType, fileType } = await req.json();
    // fileType: 'image' | 'pdf'
    // data: base64-encoded file content
    // mediaType: e.g. 'image/jpeg', 'image/png', 'application/pdf'

    if (!data || !fileType) {
      return new Response(
        JSON.stringify({ success: false, error: "data and fileType are required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const anthropic = new Anthropic();

    const contentBlock =
      fileType === "pdf"
        ? {
            type: "document" as const,
            source: {
              type: "base64" as const,
              media_type: "application/pdf" as const,
              data,
            },
          }
        : {
            type: "image" as const,
            source: {
              type: "base64" as const,
              media_type: mediaType as "image/jpeg" | "image/png" | "image/gif" | "image/webp",
              data,
            },
          };

    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 2048,
      messages: [
        {
          role: "user",
          content: [
            contentBlock,
            {
              type: "text",
              text: `Extract all menu items from this ${fileType === "pdf" ? "PDF menu" : "menu image"}, grouped by category.

Return a JSON array of category objects with this exact structure:
[
  {
    "category": "Category Name (e.g. Appetizers, Mains, Desserts, Drinks)",
    "items": [
      { "name": "Item Name", "description": "Brief description of the dish (1 sentence max, omit if not available)" }
    ]
  }
]

Rules:
- Group items under their menu section/category
- If no category is visible, use "General"
- Keep item names concise
- Include descriptions only if present on the menu; otherwise use an empty string ""
- Return ONLY the JSON array, no other text`,
            },
          ],
        },
      ],
    });

    const textContent = message.content.find((b: any) => b.type === "text");
    if (!textContent || textContent.type !== "text") {
      throw new Error("No text response from Claude");
    }

    // Strip markdown code fences if present
    const raw = textContent.text.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
    const categories = JSON.parse(raw);

    return new Response(
      JSON.stringify({ success: true, categories }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Menu processing error:", error);
    return new Response(
      JSON.stringify({ success: false, error: (error as any).message || "Failed to process menu" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
