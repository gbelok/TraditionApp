import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!supabaseUrl || !supabaseKey) {
      throw new Error("Missing Supabase configuration");
    }

    const supabase = createClient(supabaseUrl, supabaseKey);
    const { action, userId, artistName, artistData, category } = await req.json();

    if (!userId) {
      return new Response(
        JSON.stringify({ success: false, error: "userId is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    switch (action) {
      case "save": {
        if (!artistName || !artistData) {
          return new Response(
            JSON.stringify({ success: false, error: "artistName and artistData are required" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        const { error } = await supabase
          .from("saved_artists")
          .upsert({
            user_id: userId,
            artist_name: artistName,
            artist_data: artistData,
            category: category || "ketubah",
          }, { onConflict: "user_id,artist_name,category" });

        if (error) throw error;

        return new Response(
          JSON.stringify({ success: true, message: "Artist saved" }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      case "unsave": {
        if (!artistName) {
          return new Response(
            JSON.stringify({ success: false, error: "artistName is required" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        const { error } = await supabase
          .from("saved_artists")
          .delete()
          .eq("user_id", userId)
          .eq("artist_name", artistName)
          .eq("category", category || "ketubah");

        if (error) throw error;

        return new Response(
          JSON.stringify({ success: true, message: "Artist removed" }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      case "list": {
        const { data, error } = await supabase
          .from("saved_artists")
          .select("*")
          .eq("user_id", userId)
          .eq("category", category || "ketubah")
          .order("created_at", { ascending: false });

        if (error) throw error;

        return new Response(
          JSON.stringify({ success: true, data: data || [] }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      case "check": {
        const { data, error } = await supabase
          .from("saved_artists")
          .select("artist_name")
          .eq("user_id", userId)
          .eq("category", category || "ketubah");

        if (error) throw error;

        const savedNames = (data || []).map((item: { artist_name: string }) => item.artist_name);

        return new Response(
          JSON.stringify({ success: true, data: savedNames }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      default:
        return new Response(
          JSON.stringify({ success: false, error: "Invalid action. Use: save, unsave, list, or check" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
    }
  } catch (error) {
    console.error("Saved artists error:", error);
    return new Response(
      JSON.stringify({ success: false, error: error.message || "An error occurred" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
