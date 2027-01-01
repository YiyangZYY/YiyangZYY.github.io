const ALLOWED_ORIGINS = new Set([
  "https://yiyangzyy.github.io",
  "http://localhost:5173",
  "http://localhost:4173"
]);

const SLUG_PATTERN = /^[a-z0-9][a-z0-9-]{0,79}$/i;

function corsHeaders(request) {
  const origin = request.headers.get("Origin") ?? "";
  const allowOrigin = ALLOWED_ORIGINS.has(origin) ? origin : "https://yiyangzyy.github.io";
  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    Vary: "Origin"
  };
}

function json(data, request, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...corsHeaders(request)
    }
  });
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(request) });
    }

    const url = new URL(request.url);
    const match = /^\/likes\/([^/]+)$/.exec(url.pathname);
    if (!match) return json({ error: "Not found" }, request, 404);

    const slug = decodeURIComponent(match[1]);
    if (!SLUG_PATTERN.test(slug)) return json({ error: "Invalid slug" }, request, 400);

    const key = `likes:${slug}`;
    const current = Number((await env.LIKES.get(key)) ?? "0") || 0;

    if (request.method === "GET") {
      return json({ slug, count: current }, request);
    }

    if (request.method === "POST") {
      const next = current + 1;
      await env.LIKES.put(key, String(next));
      return json({ slug, count: next }, request);
    }

    return json({ error: "Method not allowed" }, request, 405);
  }
};
