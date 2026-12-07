// Nagarik Boi — book cover storage on Cloudflare R2.
//
// Deployed as the Cloudflare Worker "nagarikboi-covers" with an R2 bucket
// binding named COVERS. No secret keys: uploads are authorised by the
// signed-in user's Firebase ID token, verified here against Google's public keys.
//
//   POST /upload            (Authorization: Bearer <Firebase ID token>, body = image)
//        -> { url: "https://<worker>/covers/<uid>/<file>" }
//   GET  /covers/<uid>/<file>  -> the image, cached for a year

const FIREBASE_PROJECT_ID = "nagarikboi";
const ALLOWED_ORIGINS = [
  "https://nagarikboi.com",
  "https://www.nagarikboi.com",
  "http://localhost:3000",
];
const MAX_BYTES = 5 * 1024 * 1024;
const TYPES = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const JWKS_URL =
  "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";

let jwksCache = { keys: null, until: 0 };

function cors(origin) {
  const allowed = ALLOWED_ORIGINS.includes(origin) || /^https:\/\/[a-z0-9-]+\.vercel\.app$/.test(origin);
  return {
    "Access-Control-Allow-Origin": allowed ? origin : ALLOWED_ORIGINS[0],
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Authorization, Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

function json(body, status, origin) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...cors(origin) },
  });
}

function b64urlToBytes(s) {
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4);
  return Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
}

async function googleKeys() {
  if (jwksCache.keys && Date.now() < jwksCache.until) return jwksCache.keys;
  const res = await fetch(JWKS_URL);
  if (!res.ok) throw new Error("jwks");
  const { keys } = await res.json();
  const maxAge = /max-age=(\d+)/.exec(res.headers.get("Cache-Control") || "");
  jwksCache = { keys, until: Date.now() + (maxAge ? Number(maxAge[1]) * 1000 : 3600_000) };
  return keys;
}

/** Returns the Firebase uid, or null if the token is not valid for this project. */
async function verifyIdToken(token) {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const header = JSON.parse(new TextDecoder().decode(b64urlToBytes(parts[0])));
  const payload = JSON.parse(new TextDecoder().decode(b64urlToBytes(parts[1])));
  if (header.alg !== "RS256") return null;
  const jwk = (await googleKeys()).find((k) => k.kid === header.kid);
  if (!jwk) return null;
  const key = await crypto.subtle.importKey(
    "jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"],
  );
  const ok = await crypto.subtle.verify(
    "RSASSA-PKCS1-v1_5", key, b64urlToBytes(parts[2]),
    new TextEncoder().encode(`${parts[0]}.${parts[1]}`),
  );
  const now = Math.floor(Date.now() / 1000);
  if (!ok) return null;
  if (payload.aud !== FIREBASE_PROJECT_ID) return null;
  if (payload.iss !== `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`) return null;
  if (typeof payload.exp !== "number" || payload.exp < now) return null;
  if (typeof payload.iat !== "number" || payload.iat > now + 300) return null;
  if (typeof payload.sub !== "string" || !payload.sub) return null;
  return payload.sub;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin") || "";

    if (request.method === "OPTIONS") return new Response(null, { headers: cors(origin) });

    if (request.method === "GET" && url.pathname.startsWith("/covers/")) {
      const object = await env.COVERS.get(decodeURIComponent(url.pathname.slice(1)));
      if (!object) return new Response("Not found", { status: 404 });
      const headers = new Headers();
      object.writeHttpMetadata(headers);
      headers.set("ETag", object.httpEtag);
      headers.set("Cache-Control", "public, max-age=31536000, immutable");
      headers.set("Access-Control-Allow-Origin", "*");
      return new Response(object.body, { headers });
    }

    if (request.method === "POST" && url.pathname === "/upload") {
      const auth = request.headers.get("Authorization") || "";
      const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
      let uid = null;
      try {
        uid = token ? await verifyIdToken(token) : null;
      } catch {
        uid = null;
      }
      if (!uid) return json({ error: "লগইন যাচাই করা যায়নি। আবার লগইন করুন।" }, 401, origin);

      const type = (request.headers.get("Content-Type") || "").split(";")[0].trim();
      const ext = TYPES[type];
      if (!ext) return json({ error: "শুধু JPG, PNG বা WebP ছবি আপলোড করা যাবে।" }, 415, origin);

      const body = await request.arrayBuffer();
      if (body.byteLength === 0) return json({ error: "ফাইল খালি।" }, 400, origin);
      if (body.byteLength > MAX_BYTES) return json({ error: "ছবির সাইজ ৫ MB-এর কম হতে হবে।" }, 413, origin);

      const key = `covers/${uid}/${Date.now().toString(36)}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
      await env.COVERS.put(key, body, {
        httpMetadata: { contentType: type, cacheControl: "public, max-age=31536000, immutable" },
        customMetadata: { uploadedBy: uid },
      });
      return json({ url: `${url.origin}/${key}` }, 200, origin);
    }

    return new Response("Nagarik Boi covers", { status: 404 });
  },
};
