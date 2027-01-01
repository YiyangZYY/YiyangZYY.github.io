import "katex/dist/katex.min.css";
import { LikeButton } from "@/components/LikeButton";
import { findPost, type Post, seriesOf } from "@/data/posts";

function SeriesNav({ post, items }: { post: Post; items: Post[] }) {
  if (!post.series || items.length <= 1) return null;
  return (
    <nav className="series-box" aria-label={post.series}>
      <p className="series-box-title">{post.series}</p>
      <ol>
        {items.map((item, index) => (
          <li key={item.slug}>
            <span className="series-num">{item.part ?? index + 1}.</span>{" "}
            {item.slug === post.slug ? (
              <strong aria-current="page">{item.title}</strong>
            ) : (
              <a href={`./${item.slug}.html`}>{item.title}</a>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

function SeriesPager({ prev, next }: { prev?: Post; next?: Post }) {
  if (!prev && !next) return null;
  return (
    <nav className="post-pager" aria-label="Series navigation">
      <div>
        {prev && (
          <a href={`./${prev.slug}.html`}>
            <span className="muted">Previous</span>
            <span>← {prev.title}</span>
          </a>
        )}
      </div>
      <div className="pager-next">
        {next && (
          <a href={`./${next.slug}.html`}>
            <span className="muted">Next</span>
            <span>{next.title} →</span>
          </a>
        )}
      </div>
    </nav>
  );
}

export function PostPage({ slug }: { slug: string }) {
  const post = findPost(slug);

  if (!post) {
    return (
      <main className="wrap single">
        <h1>Post not found</h1>
        <p className="muted">
          <a href="../blog.html">← Back to Blog</a>
        </p>
      </main>
    );
  }

  const seriesItems = seriesOf(post);
  const currentIndex = seriesItems.findIndex(item => item.slug === post.slug);
  const prev = currentIndex > 0 ? seriesItems[currentIndex - 1] : undefined;
  const next = currentIndex >= 0 && currentIndex < seriesItems.length - 1 ? seriesItems[currentIndex + 1] : undefined;

  return (
    <main className="wrap single post-page">
      <aside className="post-meta">
        <a className="back-link" href="../blog.html">
          ← Blog
        </a>
        {post.date && <time>{post.date}</time>}
        {post.series && (
          <p className="muted">
            {post.series}
            {currentIndex >= 0 ? ` · Part ${post.part ?? currentIndex + 1}` : ""}
          </p>
        )}
        {post.draft && <p className="muted">Draft</p>}
      </aside>

      <header className="post-header">
        <h1>{post.title}</h1>
        {post.summary && <p className="post-summary">{post.summary}</p>}
      </header>

      <SeriesNav post={post} items={seriesItems} />

      <div className="post-body" dangerouslySetInnerHTML={{ __html: post.html }} />

      <LikeButton slug={post.slug} />

      <SeriesPager prev={prev} next={next} />
    </main>
  );
}
