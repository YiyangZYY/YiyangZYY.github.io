import { posts as loadedPosts } from "virtual:blog-posts";

export type PostKind = "post" | "note";
export type PostTopic = "research" | "engineering";

export interface Post {
  slug: string;
  title: string;
  /** YYYY-MM-DD */
  date: string;
  kind: PostKind;
  topic?: PostTopic;
  series?: string;
  part?: number;
  summary: string;
  draft?: boolean;
  html: string;
}

/**
 * Base URL of the Cloudflare Worker for post likes (see `workers/likes/README.md`).
 * Example: "https://homepage-likes.<your-subdomain>.workers.dev"
 * Leave empty to hide the button in production (local dev still shows a preview).
 */
export const likesApiUrl = "https://homepage-likes.yeeyoung.workers.dev";

/** All published posts (plus drafts during `npm run dev`), newest first. */
export const posts: readonly Post[] = loadedPosts;

/** Output path of a post's .html file relative to the site root. */
export function postFileOf(slug: string): string {
  return `blog/${slug}.html`;
}

export function findPost(slug?: string): Post | undefined {
  return slug ? posts.find(post => post.slug === slug) : undefined;
}

/** All entries belonging to the same series, ordered by part then date ascending. */
export function seriesOf(post: Post): Post[] {
  if (!post.series) return [];
  return posts
    .filter(item => item.series === post.series)
    .toSorted(
      (a, b) =>
        (a.part ?? Number.MAX_SAFE_INTEGER) - (b.part ?? Number.MAX_SAFE_INTEGER) || a.date.localeCompare(b.date)
    );
}
