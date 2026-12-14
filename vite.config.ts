import portrait from "./api/portrait";
import { collegeCatalogPage } from "./server/collegeCatalog";
import path from "path";
import type { IncomingMessage, ServerResponse } from "node:http";
import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { completeQuesty } from "./server/questyReply";
import { billingRoute } from "./server/billingRoute";

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on("data", (chunk) => chunks.push(Buffer.from(chunk)));
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

function questyApi(keys: { openai: string; deepseek: string; stripe: string; catalog: string }): Plugin {
  const handle = async (req: IncomingMessage, res: ServerResponse, next: (error?: unknown) => void) => {
    const url = req.url?.split("?")[0];
    if (url === "/api/portrait") return portrait(req,res,keys.openai,keys.catalog);
    if (url === "/api/colleges" && req.method === "GET") {
      try {
        const query = new URL(req.url ?? "/", "http://localhost").searchParams;
        const rows = await collegeCatalogPage(keys.catalog, Number(query.get("offset") ?? 0), Number(query.get("limit") ?? 250));
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify(rows));
      } catch { res.statusCode = 503; res.end(JSON.stringify({ error: "College catalog unavailable" })); }
      return;
    }
    if (url?.startsWith("/api/billing/") && req.method === "POST") {
      let body: Record<string, string | undefined> = {};
      try {
        const raw = await readBody(req);
        body = raw ? JSON.parse(raw) : {};
      } catch {
        // empty body
      }
      const [status, json] = await billingRoute(keys.stripe, url.split("/").pop() ?? "", body);
      res.statusCode = status;
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify(json));
      return;
    }
    if (url !== "/api/questy" || req.method !== "POST") {
      next();
      return;
    }
    if (!keys.openai && !keys.deepseek) {
      res.statusCode = 503;
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify({ error: "ChatGPT is not configured" }));
      return;
    }
    try {
      const raw = await readBody(req);
      const body = raw ? (JSON.parse(raw) as { text?: string; history?: { role?: string; text?: string }[]; profile?: unknown }) : {};
      const reply = await completeQuesty(keys, body);
      res.statusCode = 200;
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify(reply));
    } catch {
      res.statusCode = 502;
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify({ error: "Questy did not answer" }));
    }
  };
  return {
    name: "questy-chatgpt",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        void handle(req, res, next);
      });
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        void handle(req, res, next);
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return {
    plugins: [react(), tailwindcss(), questyApi({ openai: env.OPENAI_API_KEY || "", deepseek: env.DEEPSEEK_API_KEY || "", stripe: env.STRIPE_SECRET_KEY || "", catalog: env.VITE_SUPABASE_ANON_KEY || "" })],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
  };
});
