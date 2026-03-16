const UPSTREAM_DOH = "https://cloudflare-dns.com/dns-query";
const DNS_QUERY_PATH = "/dns-query";
const DNS_MESSAGE = "application/dns-message";

export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname !== DNS_QUERY_PATH) {
      return new Response("Not Found", { status: 404 });
    }

    if (request.method !== "GET" && request.method !== "POST") {
      return new Response("Method Not Allowed", {
        status: 405,
        headers: { Allow: "GET, POST" },
      });
    }

    const query = await readDnsWireMessage(request, url);
    if (!query.ok) {
      return query.response;
    }

    try {
      const upstreamRequest = buildUpstreamRequest(request, query.body);
      const upstreamResponse = await fetch(upstreamRequest);

      return new Response(upstreamResponse.body, {
        status: upstreamResponse.status,
        statusText: upstreamResponse.statusText,
        headers: copyResponseHeaders(upstreamResponse.headers),
      });
    } catch {
      return new Response("Upstream DoH request failed", { status: 502 });
    }
  },
};

async function readDnsWireMessage(request, url) {
  if (request.method === "GET") {
    const encoded = url.searchParams.get("dns");
    if (!encoded) {
      return { ok: false, response: new Response("Missing dns query", { status: 400 }) };
    }

    const body = decodeBase64Url(encoded);
    if (!body) {
      return { ok: false, response: new Response("Invalid dns query", { status: 400 }) };
    }

    return { ok: true, body };
  }

  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes(DNS_MESSAGE)) {
    return {
      ok: false,
      response: new Response("Unsupported content type", { status: 400 }),
    };
  }

  return { ok: true, body: new Uint8Array(await request.arrayBuffer()) };
}

function decodeBase64Url(value) {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/");
  const remainder = padded.length % 4;
  const normalized = remainder === 0 ? padded : `${padded}${"=".repeat(4 - remainder)}`;

  try {
    const binary = atob(normalized);
    return Uint8Array.from(binary, (char) => char.charCodeAt(0));
  } catch {
    return null;
  }
}

function buildUpstreamRequest(request, body) {
  const headers = new Headers({
    accept: DNS_MESSAGE,
    "content-type": DNS_MESSAGE,
  });

  const requestAccept = request.headers.get("accept");
  if (requestAccept) {
    headers.set("accept", requestAccept);
  }

  return new Request(UPSTREAM_DOH, {
    method: "POST",
    headers,
    body: body.slice().buffer,
  });
}

function copyResponseHeaders(source) {
  const headers = new Headers(source);
  headers.set("content-type", DNS_MESSAGE);
  headers.set("cache-control", "no-store");
  headers.delete("content-length");
  return headers;
}
