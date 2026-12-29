// supabase/functions/chat/index.ts
// Deploy with: supabase functions deploy chat

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const SYSTEM = `You are an expert India tourism assistant for the "India Tourism Insights" dashboard. You help users with:
- India travel FAQs (best time to visit, visa info, budgets, safety, food, transport)
- State-specific tourism info and top attractions
- Tourism statistics and data shown on this dashboard (domestic: 540M, international: 21M visitors in 2024; top states: UP 56M, Maharashtra 48M, Rajasthan 35M, Karnataka 31M, Tamil Nadu 29M, Kerala 28M; GDP contribution 9.2%; UNESCO sites: 42)
- Destination recommendations based on preferences
Keep responses concise, friendly, and helpful. Use bullet points when listing multiple items. Always be enthusiastic about India's incredible tourism.`;

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: CORS });
  }

  try {
    const { messages } = await req.json();

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": Deno.env.get("ANTHROPIC_API_KEY") ?? "",
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-haiku-4-5-20251001",
        max_tokens: 1000,
        system: SYSTEM,
        messages,
      }),
    });

    const data = await response.json();

    return new Response(JSON.stringify(data), {
      headers: { ...CORS, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...CORS, "Content-Type": "application/json" },
    });
  }
});