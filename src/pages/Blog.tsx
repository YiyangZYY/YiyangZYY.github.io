import { Section } from "@/components/blocks";
import { type Post, postFileOf, posts } from "@/data/posts";

type EntryGroup = { type: "single"; post: Post } | { type: "series"; name: string; items: Post[] };

function groupEntries(items: Post[]): EntryGroup[] {
  const seenSeries = new Set<string>();
  const result: EntryGroup[] = [];

  for (const post of items) {
    if (!post.series) {
      result.push({ type: "single", post });
      continue;
    }
    if (seenSeries.has(post.series)) continue;
    seenSeries.add(post.series);
    const members = items
      .filter(item => item.series === post.series)
      .toSorted(
        (a, b) =>
          (a.part ?? Number.MAX_SAFE_INTEGER) - (b.part ?? Number.MAX_SAFE_INTEGER) || a.date.localeCompare(b.date)
      );
    result.push({ type: "series", name: post.series, items: members });
  }

  return result;
}

function PostList({ items }: { items: Post[] }) {
  const groups = groupEntries(items);
  return (
    <div className="blog-list">
      {groups.map(group =>
        group.type === "single" ? (
          <article key={group.post.slug}>
            <h3>
              <a href={`./${postFileOf(group.post.slug)}`}>{group.post.title}</a>
            </h3>
            <p className="muted">
              <time>{group.post.date}</time>
              {group.post.draft ? " · Draft" : ""}
            </p>
            {group.post.summary && <p>{group.post.summary}</p>}
          </article>
        ) : (
          <div className="series-group" key={group.name}>
            <h3 className="series-title">{group.name}</h3>
            <ol className="series-entries">
              {group.items.map((item, index) => (
                <li key={item.slug}>
                  <div>
                    <a href={`./${postFileOf(item.slug)}`}>
                      <span className="series-num">{item.part ?? index + 1}.</span> {item.title}
                    </a>
                    {item.summary && <p className="muted">{item.summary}</p>}
                  </div>
                  <time className="period">
                    {item.date}
                    {item.draft ? " · Draft" : ""}
                  </time>
                </li>
              ))}
            </ol>
          </div>
        )
      )}
    </div>
  );
}

function PostSubgroup({ label, items }: { label: string; items: Post[] }) {
  if (items.length === 0) return null;
  return (
    <div className="blog-subgroup">
      <h3 className="blog-topic">{label}</h3>
      <PostList items={items} />
    </div>
  );
}

export function Blog() {
  const longPosts = posts.filter(post => post.kind === "post");
  const notes = posts.filter(post => post.kind === "note");
  const researchPosts = longPosts.filter(post => post.topic === "research");
  const engineeringPosts = longPosts.filter(post => post.topic === "engineering");
  const generalPosts = longPosts.filter(post => !post.topic);

  return (
    <main className="wrap single">
      <h1>Blog</h1>
      {posts.length === 0 && <p className="muted">No posts yet.</p>}
      {longPosts.length > 0 && (
        <Section title="Posts">
          <PostSubgroup label="Research" items={researchPosts} />
          <PostSubgroup label="Engineering" items={engineeringPosts} />
          {generalPosts.length > 0 && <PostList items={generalPosts} />}
        </Section>
      )}
      {notes.length > 0 && (
        <Section title="Notes">
          <PostList items={notes} />
        </Section>
      )}
    </main>
  );
}
