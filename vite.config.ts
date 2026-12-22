import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import { fileOf, type Page, pages } from "./src/data/pages.ts";

/** Turns the template index.html into one page */
function fillTemplate(template: string, page: Page): string {
  const escape = (text: string): string => text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  return template
    .replaceAll("{{id}}", page.id)
    .replaceAll("{{title}}", escape(page.title))
    .replaceAll("{{description}}", escape(page.description));
}

// GitHub Pages needs a file for every address: make them all from index.html.
const buildPages: Plugin = {
  name: "build-pages",
  apply: "build",
  enforce: "post",
  generateBundle(_options, bundle) {
    const template = bundle["index.html"];
    if (template?.type !== "asset") throw new Error("index.html is missing from the build");
    // Vite drops this attribute from the script of index.html, where it is explained
    const html = String(template.source).replace('<script type="module"', '<script type="module" blocking="render"');
    if (!html.includes('blocking="render"')) throw new Error("The script of index.html was not found");
    for (const page of pages) {
      if (page.id === "home") template.source = fillTemplate(html, page);
      else this.emitFile({ type: "asset", fileName: fileOf(page), source: fillTemplate(html, page) });
    }
  }
};

// The same for `npm run dev`, where every page is made when it is asked for.
const servePages: Plugin = {
  name: "serve-pages",
  apply: "serve",
  configureServer(server) {
    server.middlewares.use((request, _response, next) => {
      if (findPage(request.url)) request.url = "/index.html";
      next();
    });
  },
  transformIndexHtml: {
    order: "pre",
    handler: (html, { originalUrl }) => fillTemplate(html, findPage(originalUrl) ?? pages[0])
  }
};

function findPage(url = ""): Page | undefined {
  const path = url.split(/[?#]/)[0];
  return pages.find(page => path === `/${fileOf(page)}`);
}

// The page is drawn by script, so without this the fonts load late and the text jumps.
const preloadFonts: Plugin = {
  name: "preload-fonts",
  transformIndexHtml: {
    order: "post",
    handler: (_html, { bundle }) =>
      Object.keys(bundle ?? {})
        .filter(f => /(sans-3-latin-wght|serif-4-latin-wght|kaushan-script-latin-400).*\.woff2$/.test(f))
        .map(f => ({
          tag: "link",
          attrs: { rel: "preload", href: `./${f}`, as: "font", type: "font/woff2", crossorigin: "" },
          injectTo: "head"
        }))
  }
};

export default defineConfig({
  // Relative URLs work for both <user>.github.io and <user>.github.io/<repo>.
  base: "./",
  plugins: [react(), buildPages, servePages, preloadFonts],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } }
});
