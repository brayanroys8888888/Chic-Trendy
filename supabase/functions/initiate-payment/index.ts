import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { amount, email, userId, externalId, message, redirectUrl } = await req.json();

    const apiUser = Deno.env.get("FAPSHI_API_USER");
    const apiKey = Deno.env.get("FAPSHI_API_KEY");
    const baseUrl = Deno.env.get("FAPSHI_BASE_URL") || "https://live.fapshi.com";

    if (!apiUser || !apiKey) {
      throw new Error("Fapshi credentials not configured in Supabase Secrets.");
    }

    const response = await fetch(`${baseUrl}/initiate-pay`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apiuser: apiUser,
        apikey: apiKey,
      },
      body: JSON.stringify({
        amount,
        email,
        userId,
        externalId,
        message: message || "Commande Chic & Trendy",
        redirectUrl,
      }),
    });

    const data = await response.json();
    return new Response(JSON.stringify(data), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: response.ok ? 200 : 400,
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
