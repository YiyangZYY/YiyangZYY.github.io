# Post Likes Worker (Cloudflare Workers + KV)

A minimal zero-dependency Worker that stores per-post like counts in Cloudflare KV.

## Deploy (2 minutes)

```bash
cd workers/likes

# 1. Log in to Cloudflare
npx wrangler login

# 2. Create the KV namespace and copy the returned `id` into wrangler.toml
npx wrangler kv namespace create LIKES

# 3. Deploy the Worker
npx wrangler deploy
```

Wrangler will print a URL like `https://homepage-likes.<your-subdomain>.workers.dev`.

Paste that URL into `likesApiUrl` in `src/data/posts.ts`, then rebuild and deploy the homepage.
