# doh-worker

A minimal Cloudflare Worker project for a usable DNS-over-HTTPS proxy.

This repo ships two deployment variants:

- TypeScript project for Wrangler deploys: [`src/index.ts`](./src/index.ts)
- Single-file JavaScript for Cloudflare Web UI paste deploys: [`web-ui/worker.js`](./web-ui/worker.js)

## Local usage

```sh
npm install
mkdir -p .local-wrangler/config .local-wrangler/cache .local-wrangler/data .local-wrangler/state .local-wrangler/tmp
XDG_CONFIG_HOME=$PWD/.local-wrangler/config \
XDG_CACHE_HOME=$PWD/.local-wrangler/cache \
XDG_DATA_HOME=$PWD/.local-wrangler/data \
XDG_STATE_HOME=$PWD/.local-wrangler/state \
TMPDIR=$PWD/.local-wrangler/tmp \
npm run dev -- --ip 127.0.0.1 --port 8787
```

Endpoint:

- `GET /dns-query?dns=<base64url>`
- `POST /dns-query` with `application/dns-message`

The worker accepts standard DoH wire-format queries and forwards them to the
upstream DoH server configured in Wrangler.

## Config

- `UPSTREAM_DOH`: upstream DoH endpoint

## Deploy with Wrangler

1. Install dependencies:

```sh
npm install
```

2. Log in to Cloudflare:

```sh
npx wrangler login
```

3. Verify the active account:

```sh
npx wrangler whoami
```

4. Deploy the Worker:

```sh
npx wrangler deploy
```

5. After deploy, use the generated `workers.dev` URL:

```text
https://<your-worker>.<your-subdomain>.workers.dev/dns-query
```

If you want to use a custom domain later, add a route or custom domain in
`wrangler.jsonc` and deploy again.

## Deploy in Cloudflare Web UI

Use this path if you want to paste a single file directly in the Cloudflare
dashboard instead of using Wrangler.

1. Open the Cloudflare dashboard and create a new Worker.
2. Replace the default code with [`web-ui/worker.js`](./web-ui/worker.js).
3. Save and deploy.
4. Use the generated Worker URL with `/dns-query`.

Notes:

- The Web UI version is plain JavaScript on purpose, so it can be pasted as-is.
- It uses an inline upstream DoH endpoint: `https://cloudflare-dns.com/dns-query`.
- If you later want environment variables, multiple files, or CI/CD, switch to the Wrangler version.

## Smoke test

Example query for `A example.com`:

```sh
curl --get 'http://127.0.0.1:8787/dns-query' \
  --data-urlencode 'dns=EjQBAAABAAAAAAAAB2V4YW1wbGUDY29tAAABAAE' \
  --output /tmp/example.com.dns
```

If the request succeeds, the response body is a binary DNS message.

You can test a deployed Worker by replacing the host:

```sh
curl --get 'https://<your-worker>.<your-subdomain>.workers.dev/dns-query' \
  --data-urlencode 'dns=EjQBAAABAAAAAAAAB2V4YW1wbGUDY29tAAABAAE' \
  --output /tmp/example.com.dns
```
