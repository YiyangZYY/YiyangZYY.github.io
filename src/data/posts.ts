interface Post {
  title: string;
  /** YYYY-MM-DD */
  date: string;
  summary: string;
  url: string;
}

// Newest first. While this is empty, the Blog page says there are no posts yet.
export const posts: Post[] = [];
