/// <reference types="vite/client" />

declare module "virtual:blog-posts" {
  import type { Post } from "@/data/posts";
  export const posts: readonly Post[];
}
