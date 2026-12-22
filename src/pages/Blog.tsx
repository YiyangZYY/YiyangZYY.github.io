import { posts } from "@/data/posts";

export function Blog() {
  return (
    <main className="wrap single">
      <h1>Blog</h1>
      {posts.length === 0 && <p className="muted">No posts yet.</p>}
      {posts.map(post => (
        <article key={post.url}>
          <h2>
            <a href={post.url}>{post.title}</a>
          </h2>
          <p className="muted">
            <time>{post.date}</time>
          </p>
          <p>{post.summary}</p>
        </article>
      ))}
    </main>
  );
}
