// Server-side Groq chat proxy for optional spelling correction / hook helpers.
const json = (statusCode, body) => new Response(JSON.stringify(body), {
  status: statusCode, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
});
export default async (request) => {
  if (request.method !== "POST") return json(405, { error: "Method not allowed" });
  const key = process.env.GROQ_API_KEY;
  if (!key) return json(503, { error: "Server AI is not configured. Set GROQ_API_KEY in Netlify environment variables." });
  let payload;
  try { payload = await request.json(); } catch { return json(400, { error: "Invalid JSON." }); }
  if (!Array.isArray(payload.messages) || payload.messages.length > 4 || JSON.stringify(payload).length > 50000)
    return json(400, { error: "Invalid or oversized request." });
  // Pin the model and conservative output settings; clients cannot select arbitrary upstream endpoints.
  payload.model = "openai/gpt-oss-120b";
  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify(payload), signal: AbortSignal.timeout(60000)
    });
    const body = await response.text();
    return new Response(body, { status: response.status, headers: {
      "content-type": response.headers.get("content-type") || "application/json",
      "cache-control": "no-store"
    }});
  } catch {
    return json(502, { error: "Groq upstream request failed." });
  }
};
