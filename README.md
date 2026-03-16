# doh-worker

A minimal Cloudflare Worker project for a usable DNS-over-HTTPS proxy.

## Local usage

```sh
npm install
npm run dev
```

Endpoint:

- `GET /dns-query?dns=<base64url>`
- `POST /dns-query` with `application/dns-message`

The worker accepts standard DoH wire-format queries and forwards them to the
upstream DoH server configured in Wrangler.

## Config

- `UPSTREAM_DOH`: upstream DoH endpoint

## Smoke test

Example query for `A example.com`:

```sh
curl --get 'http://127.0.0.1:8787/dns-query' \
  --data-urlencode 'dns=EjQBAAABAAAAAAAAB2V4YW1wbGUDY29tAAABAAE' \
  --output /tmp/example.com.dns
```

If the request succeeds, the response body is a binary DNS message.
