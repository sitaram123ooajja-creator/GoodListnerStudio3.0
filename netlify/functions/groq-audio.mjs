// Server-side Groq transcription proxy. Requires GROQ_API_KEY in Netlify environment.
// Netlify Functions v2 Request handler; no secret is sent to the browser.
const MAX_BYTES = 5 * 1024 * 1024; // stay below Netlify's synchronous function payload limit
const json = (statusCode, body) => new Response(JSON.stringify(body), {
  status: statusCode, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
});
export default async (request) => {
  if (request.method !== "POST") return json(405, { error: "Method not allowed" });
  const key = process.env.GROQ_API_KEY;
  if (!key) return json(503, { error: "Server transcription is not configured. Set GROQ_API_KEY in Netlify environment variables." });
  const length = Number(request.headers.get("content-length") || 0);
  if (length > MAX_BYTES) return json(413, { error: "Audio chunk too large. Reduce chunk size or use local Whisper." });
  let form;
  try { form = await request.formData(); } catch { return json(400, { error: "Invalid multipart form data." }); }
  const file = form.get("file");
  if (!(file instanceof File)) return json(400, { error: "Audio file is required." });
  if (file.size > MAX_BYTES) return json(413, { error: "Audio chunk exceeds 5 MB." });
  const task = form.get("task") === "translations" ? "translations" : "transcriptions";
  const allowed = new Set(["audio/wav", "audio/x-wav", "audio/mpeg", "audio/mp4", "audio/webm", "application/octet-stream"]);
  if (file.type && !allowed.has(file.type)) return json(415, { error: "Unsupported audio content type." });
  const upstream = new FormData();
  for (const [name, value] of form.entries()) if (name !== "task") upstream.append(name, value);
  try {
    const response = await fetch(`https://api.groq.com/openai/v1/audio/${task}`, {
      method: "POST", headers: { Authorization: `Bearer ${key}` }, body: upstream,
      signal: AbortSignal.timeout(120000)
    });
    const body = await response.text();
    return new Response(body, { status: response.status, headers: {
      "content-type": response.headers.get("content-type") || "application/json",
      "cache-control": "no-store"
    }});
  } catch (error) {
    return json(502, { error: "Groq upstream request failed. Please retry or use local Whisper." });
  }
};
