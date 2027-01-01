# Writing Blog Posts

Add a `.md` file in this directory (e.g. `hello-2027.md`). The filename becomes the URL slug (`blog/hello-2027.html`). Files starting with `_` (like `_template.md`) and `README.md` are ignored.

## Frontmatter

```yaml
---
title: "Hello 2027"
date: "2027-01-01"
kind: note # "post" (default) or "note"
topic: engineering # optional: "research" or "engineering" (groups Posts; never shown as a tag on titles)
series: "Building sionna-rs" # optional: groups entries together and adds series + prev/next navigation
part: 1 # optional: order within a series (defaults to date ascending)
summary: "A one-line summary shown on the Blog page and in social previews."
draft: false # optional: true shows during `npm run dev` but excludes from `npm run build`
---
```

## Supported Markdown

- Standard GitHub Flavored Markdown (tables, task lists, strikethrough, blockquotes)
- Math via KaTeX: inline `$E = mc^2$` and display `$$...$$`
- Syntax-highlighted code blocks via Shiki (automatic light & dark mode), e.g. `` ```rust ``, `` ```cpp ``, `` ```python ``
- Pure Markdown body — easy to copy-paste directly into NTU Blog
