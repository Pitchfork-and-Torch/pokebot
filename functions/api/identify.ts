const ALLOW = new Set(["x.ai", "www.x.ai", "grok.com", "www.grok.com"]);
const WINDOW_MS = 60_000;
const MAX_HITS = 20;
const hits = new Map<string, { n: number; t: number }>();

function allow(url: string): boolean {
  try {
    const u = new URL(url);
    return (u.protocol === "https:" || u.protocol === "http:") && ALLOW.has(u.hostname) && u.pathname.startsWith("/bot/");
  } catch {
    return false;
  }
}

function limited(ip: string): boolean {
  const now = Date.now();
  const cur = hits.get(ip);
  if (!cur || now - cur.t > WINDOW_MS) {
    hits.set(ip, { n: 1, t: now });
    return false;
  }
  cur.n += 1;
  return cur.n > MAX_HITS;
}

const HEADERS = { "cache-control": "no-store", "x-content-type-options": "nosniff" };

function json(body: unknown, status = 200, extra: Record<string, string> = {}): Response {
  return Response.json(body, { status, headers: { ...HEADERS, ...extra } });
}

export const onRequest = (): Response => json({ error: "method" }, 405, { allow: "POST" });

export const onRequestPost = async (ctx: { request: Request }): Promise<Response> => {
  const ip = ctx.request.headers.get("cf-connecting-ip") || ctx.request.headers.get("x-forwarded-for") || "local";
  if (limited(ip.split(",")[0]?.trim() || "local")) {
    return json({ error: "rate" }, 429, { "retry-after": "60" });
  }
  let body: { url?: string } = {};
  try {
    body = (await ctx.request.json()) as { url?: string };
  } catch {
    return json({ error: "json" }, 400);
  }
  const url = (body.url || "").trim();
  if (!allow(url)) return json({ error: "host" }, 400);
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), 4000);
  try {
    let current = url;
    let res: Response | null = null;
    for (let hop = 0; hop < 4; hop++) {
      res = await fetch(current, {
        headers: { "User-Agent": "PokeBot-Field-Guide/4 identify", Accept: "text/html" },
        redirect: "manual",
        signal: ac.signal,
      });
      if (res.status < 300 || res.status >= 400) break;
      const loc = res.headers.get("location");
      if (!loc) return json({ error: "host" }, 400);
      const next = new URL(loc, current).href;
      if (!allow(next)) return json({ error: "host" }, 400);
      current = next;
      res = null;
    }
    if (!res || !allow(current)) return json({ error: "host" }, 400);
    const html = (await res.text()).slice(0, 120_000);
    return json({ url: current, html, status: res.status });
  } catch {
    return json({ error: "fetch" }, 504);
  } finally {
    clearTimeout(timer);
  }
};
