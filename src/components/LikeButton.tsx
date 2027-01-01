import { useEffect, useState } from "react";
import { likesApiUrl } from "@/data/posts";

interface LikeResponse {
  count?: unknown;
}

function readLocalLiked(slug: string): boolean {
  try {
    return localStorage.getItem(`liked:${slug}`) === "1";
  } catch {
    return false;
  }
}

function writeLocalLiked(slug: string): void {
  try {
    localStorage.setItem(`liked:${slug}`, "1");
  } catch {
    // Ignore storage errors in private browsing modes.
  }
}

function parseCount(data: LikeResponse): number | undefined {
  return typeof data.count === "number" && Number.isFinite(data.count) ? data.count : undefined;
}

export function LikeButton({ slug }: { slug: string }) {
  const endpoint = likesApiUrl.replace(/\/+$/, "");
  const isDevPreview = !endpoint && import.meta.env.DEV;
  const [count, setCount] = useState<number | null>(isDevPreview ? 0 : null);
  const [liked, setLiked] = useState(() => readLocalLiked(slug));
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!endpoint) return;
    const controller = new AbortController();
    fetch(`${endpoint}/likes/${encodeURIComponent(slug)}`, { signal: controller.signal })
      .then(res => (res.ok ? (res.json() as Promise<LikeResponse>) : undefined))
      .then(data => {
        const value = data ? parseCount(data) : undefined;
        if (value !== undefined) setCount(value);
      })
      .catch(() => {
        // Keep silent if the counter service is unreachable.
      });
    return () => {
      controller.abort();
    };
  }, [endpoint, slug]);

  if (!endpoint && !isDevPreview) return null;

  const handleClick = () => {
    if (liked || busy) return;
    setLiked(true);
    setCount(prev => (prev ?? 0) + 1);
    writeLocalLiked(slug);
    if (!endpoint) return;

    setBusy(true);
    fetch(`${endpoint}/likes/${encodeURIComponent(slug)}`, { method: "POST" })
      .then(res => (res.ok ? (res.json() as Promise<LikeResponse>) : undefined))
      .then(data => {
        const value = data ? parseCount(data) : undefined;
        if (value !== undefined) setCount(value);
      })
      .catch(() => {
        // Keep optimistic UI state on transient network errors.
      })
      .finally(() => {
        setBusy(false);
      });
  };

  return (
    <div className="post-like">
      <button
        type="button"
        className="like-button"
        aria-pressed={liked}
        aria-label={liked ? "Liked this post" : "Like this post"}
        disabled={liked || busy}
        onClick={handleClick}
      >
        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
          <path d="M12 20.3c-.3 0-.6-.1-.8-.3C6.3 15.7 3 12.7 3 8.9 3 6.1 5.2 4 7.9 4c1.6 0 3.1.8 4.1 2 1-1.2 2.5-2 4.1-2C18.8 4 21 6.1 21 8.9c0 3.8-3.3 6.8-8.2 11.1-.2.2-.5.3-.8.3z" />
        </svg>
        <span>{liked ? "Liked" : "Like"}</span>
        {count !== null && <span className="like-count">{count}</span>}
      </button>
    </div>
  );
}
