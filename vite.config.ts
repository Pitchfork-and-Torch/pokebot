import { defineConfig, type Plugin } from "vitest/config";
import react from "@vitejs/plugin-react";

const ALLOW = new Set(["x.ai", "www.x.ai", "grok.com", "www.grok.com"]);

function allowIdentify(url: string): boolean {
  try {
    const u = new URL(url);
    return (u.protocol === "https:" || u.protocol === "http:") && ALLOW.has(u.hostname) && u.pathname.startsWith("/bot/");
  } catch {
    return false;
  }
}

function identifyPlugin(): Plugin {
  function reject(res: { statusCode: number; setHeader: Function; end: Function }, status: number, error: string) {
    res.statusCode = status;
    res.setHeader("content-type", "application/json");
    res.end(JSON.stringify({ error }));
  }

  async function handle(req: { method?: string; on: Function }, res: { statusCode: number; setHeader: Function; end: Function }, next: () => void) {
    if (req.method !== "POST") return next();
    const chunks: Buffer[] = [];
    req.on("data", (c: Buffer) => chunks.push(c));
    req.on("end", async () => {
      try {
        const body = JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}") as { url?: string };
        const url = (body.url || "").trim();
        if (!allowIdentify(url)) {
          reject(res, 400, "host");
          return;
        }
        let current = url;
        let response: Response | null = null;
        for (let hop = 0; hop < 4; hop++) {
          const r = await fetch(current, {
            headers: { "User-Agent": "PokeBot-Field-Guide/4 identify", Accept: "text/html" },
            redirect: "manual",
            signal: AbortSignal.timeout(4000),
          });
          if (r.status >= 300 && r.status < 400) {
            const loc = r.headers.get("location");
            await r.body?.cancel().catch(() => undefined);
            if (!loc) {
              reject(res, 400, "host");
              return;
            }
            const nextUrl = new URL(loc, current).href;
            if (!allowIdentify(nextUrl)) {
              reject(res, 400, "host");
              return;
            }
            current = nextUrl;
            continue;
          }
          response = r;
          break;
        }
        if (!response || response.status === 0) {
          reject(res, 400, "host");
          return;
        }
        const html = (await response.text()).slice(0, 120_000);
        res.statusCode = 200;
        res.setHeader("content-type", "application/json");
        res.end(JSON.stringify({ url: current, html, status: response.status }));
      } catch {
        reject(res, 400, "bad");
      }
    });
  }
  return {
    name: "identify-api",
    configureServer(server) {
      server.middlewares.use("/api/identify", handle);
    },
    configurePreviewServer(server) {
      server.middlewares.use("/api/identify", handle);
    },
  };
}

export default defineConfig({
  plugins: [react(), identifyPlugin()],
  server: { host: "127.0.0.1", port: 5173, strictPort: true },
  preview: { host: "127.0.0.1", port: 4173, strictPort: true },
  build: {
    rollupOptions: {
      input: { main: "index.html", notFound: "404.html" },
    },
  },
  test: {
    environment: "jsdom",
    include: ["src/test/**/*.test.ts", "src/test/**/*.test.tsx"],
  },
});
