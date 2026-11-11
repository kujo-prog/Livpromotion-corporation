import express, { type Express, type Request, type Response, type NextFunction } from "express";
import fs from "fs";
import { type Server } from "http";
import { nanoid } from "nanoid";
import path from "path";
import { createServer as createViteServer } from "vite";
import viteConfig from "../../vite.config";
import { readPublicCms } from "../publicCms";
import { registerSitemap } from "../sitemap";
import { composeHtml, redirectForPath, isAssetPath } from "../seo";

function registerPageRedirects(app: Express) {
  registerSitemap(app);
  app.use((req: Request, res: Response, next: NextFunction) => {
    if (req.method !== "GET" && req.method !== "HEAD") return next();
    const target = redirectForPath(req.originalUrl);
    if (target) return res.redirect(301, target);
    next();
  });
}
function handleNonPage(req: Request, res: Response): boolean {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.status(404).type("text/plain").send("Not found\n"); return true;
  }
  // Express use("*") strips the matched prefix from req.path; originalUrl is
  // required here or missing .txt/.js files would reach the React 404 page.
  const originalPath = req.originalUrl.split("?")[0];
  if (isAssetPath(originalPath)) {
    res.status(404).type("text/plain").send("Not found\n"); return true;
  }
  return false;
}
function renderingUnavailable(res: Response) {
  // No false 404 and no empty HTML 200 if rendering or CMS temporarily fails.
  // A successful request uses the same React tree for every user agent.
  return res.status(503).set({ "Cache-Control": "no-cache", "Retry-After": "30", "X-Robots-Tag": "noindex" })
    .type("html").send('<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>一時的に利用できません | リブプロモーション株式会社</title></head><body><main><h1>一時的に利用できません</h1><p>時間をおいて再度お試しください。</p></main></body></html>');
}

export async function setupVite(app: Express, server: Server) {
  registerPageRedirects(app);
  const vite = await createViteServer({
    ...viteConfig, configFile: false,
    server: { middlewareMode: true, hmr: { server }, allowedHosts: true as const },
    appType: "custom",
  });
  // Vite may render its own HTML 404 for a missing public file. Serve existing
  // public resources first, then use plain 404 for absent non-module assets.
  app.use(express.static(path.resolve(import.meta.dirname, "../../client/public"), { index: false, redirect: false }));
  app.use((req, res, next) => {
    const viteInternal = /^\/(src|node_modules|@vite|@fs|@id|__manus__)(\/|$)/.test(req.path);
    if (!viteInternal && isAssetPath(req.path) && handleNonPage(req, res)) return;
    next();
  });
  app.use(vite.middlewares);
  app.use("*", async (req, res) => {
    if (handleNonPage(req, res)) return;
    try {
      const templatePath = path.resolve(import.meta.dirname, "../..", "client/index.html");
      let template = await fs.promises.readFile(templatePath, "utf-8");
      template = template.replace('src="/src/main.tsx"', () => `src="/src/main.tsx?v=${nanoid()}"`);
      template = await vite.transformIndexHtml(req.originalUrl, template);
      template = template.replace("</head>", '<link rel="stylesheet" href="/src/index.css?direct" data-ssr-dev-css></head>');
      const { render } = await vite.ssrLoadModule("/src/entry-server.tsx");
      const result = await render(req.originalUrl, readPublicCms);
      res.status(result.head.notFound ? 404 : 200).set("Cache-Control", "no-cache").type("html")
        .end(composeHtml(template, result.html, result.head, result.dehydratedState));
    } catch (error) {
      vite.ssrFixStacktrace(error as Error);
      console.error("[SSR] Preview render failed", error);
      renderingUnavailable(res);
    }
  });
}

export function serveStatic(app: Express) {
  const distPath = process.env.NODE_ENV === "development"
    ? path.resolve(import.meta.dirname, "../../dist/public") : path.resolve(import.meta.dirname, "public");
  const serverEntryPath = process.env.NODE_ENV === "development"
    ? path.resolve(import.meta.dirname, "../../dist/server-ssr/entry-server.js") : path.resolve(import.meta.dirname, "server-ssr/entry-server.js");
  registerPageRedirects(app);
  app.use(express.static(distPath, { index: false, redirect: false }));
  app.use("*", async (req, res) => {
    if (handleNonPage(req, res)) return;
    try {
      const template = await fs.promises.readFile(path.join(distPath, "index.html"), "utf-8");
      const { render } = await import(serverEntryPath);
      const result = await render(req.originalUrl, readPublicCms);
      res.status(result.head.notFound ? 404 : 200).set("Cache-Control", "no-cache").type("html")
        .end(composeHtml(template, result.html, result.head, result.dehydratedState));
    } catch (error) {
      console.error("[SSR] Render failed", error);
      renderingUnavailable(res);
    }
  });
}
