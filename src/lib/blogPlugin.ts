import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, extname, join } from "node:path";
import rehypeShiki from "@shikijs/rehype";
import matter from "gray-matter";
import rehypeKatex from "rehype-katex";
import rehypeStringify from "rehype-stringify";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";
import type { Plugin } from "vite";
import type { Post, PostKind, PostTopic } from "../data/posts.ts";

const VIRTUAL_ID = "virtual:blog-posts";
const RESOLVED_ID = `\0${VIRTUAL_ID}`;

const markdownProcessor = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkMath)
  .use(remarkRehype)
  .use(rehypeKatex)
  .use(rehypeShiki, {
    themes: { light: "github-light", dark: "github-dark" },
    defaultColor: false
  })
  .use(rehypeStringify);

function asString(value: unknown): string | undefined {
  if (typeof value === "string") return value.trim() || undefined;
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value.toISOString().slice(0, 10);
  return undefined;
}

function asKind(value: unknown): PostKind {
  return value === "note" ? "note" : "post";
}

function asTopic(value: unknown): PostTopic | undefined {
  if (value === "research" || value === "engineering") return value;
  return undefined;
}

function asPart(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

function parsePostFile(filePath: string): { meta: Omit<Post, "html">; content: string } {
  const raw = readFileSync(filePath, "utf8");
  const { data, content } = matter(raw);
  const record = data as Record<string, unknown>;
  const slug = asString(record.slug) ?? basename(filePath, extname(filePath));
  const title = asString(record.title) ?? slug;
  const date = asString(record.date) ?? "";
  const summary = asString(record.summary) ?? "";
  const draft = record.draft === true;

  return {
    meta: {
      slug,
      title,
      date,
      kind: asKind(record.kind),
      topic: asTopic(record.topic),
      series: asString(record.series),
      part: asPart(record.part),
      summary,
      ...(draft ? { draft: true } : {})
    },
    content
  };
}

/** Loads and compiles all Markdown posts from `<rootDir>/posts`. */
export async function loadPosts(rootDir: string, includeDrafts: boolean): Promise<Post[]> {
  const postsDir = join(rootDir, "posts");
  if (!existsSync(postsDir)) return [];

  const files = readdirSync(postsDir).filter(
    name => name.endsWith(".md") && !name.startsWith("_") && name.toLowerCase() !== "readme.md"
  );

  const loaded: Post[] = [];
  for (const name of files) {
    const { meta, content } = parsePostFile(join(postsDir, name));
    if (meta.draft && !includeDrafts) continue;
    const html = String(await markdownProcessor.process(content));
    loaded.push({ ...meta, html });
  }

  return loaded.sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
}

/** Exposes compiled Markdown posts as `virtual:blog-posts` with dev hot-reload. */
export function blogPostsPlugin(): Plugin {
  let rootDir = process.cwd();
  let includeDrafts = false;

  return {
    name: "blog-posts",
    configResolved(config) {
      rootDir = config.root;
      includeDrafts = config.command === "serve";
    },
    resolveId(id) {
      if (id === VIRTUAL_ID) return RESOLVED_ID;
      return undefined;
    },
    async load(id) {
      if (id !== RESOLVED_ID) return undefined;
      const posts = await loadPosts(rootDir, includeDrafts);
      return `export const posts = ${JSON.stringify(posts)};`;
    },
    configureServer(server) {
      const postsDir = join(rootDir, "posts");
      server.watcher.add(postsDir);
      const reload = (file: string) => {
        if (!file.startsWith(postsDir) || !file.endsWith(".md")) return;
        const mod = server.moduleGraph.getModuleById(RESOLVED_ID);
        if (mod) server.moduleGraph.invalidateModule(mod);
        server.ws.send({ type: "full-reload" });
      };
      server.watcher.on("add", reload);
      server.watcher.on("change", reload);
      server.watcher.on("unlink", reload);
    }
  };
}
