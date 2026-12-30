/**
 * TEK1 KORA — Cloudflare Worker
 * بروكسي لـ football-data.org: بيحط هيدر X-Auth-Token من متغير البيئة FOOTBALL_TOKEN،
 * وبيسمح بالـ CORS من أصل الموقع بس.
 *
 * مفيش أي توكن في الكود. التوكن بيتحط في Cloudflare كـ Secret اسمه FOOTBALL_TOKEN.
 */

const ALLOWED_ORIGIN = "https://idkhamo28-arch.github.io";
const UPSTREAM = "https://api.football-data.org";

// المسارات المسموح بها بس (عشان البروكسي ميبقاش مفتوح لأي حاجة)
const ALLOWED_PATHS = [
  /^\/v4\/matches(\/|$)/,
  /^\/v4\/competitions(\/|$)/,
  /^\/v4\/teams(\/|$)/,
  /^\/v4\/persons(\/|$)/,
  /^\/v4\/areas(\/|$)/,
];

function corsHeaders(origin) {
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin",
  };
}

function jsonResponse(payload, status, extraHeaders) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...(extraHeaders || {}),
    },
  });
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";

    // preflight
    if (request.method === "OPTIONS") {
      if (origin !== ALLOWED_ORIGIN) return new Response(null, { status: 204 });
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }

    if (request.method !== "GET") {
      return jsonResponse({ error: "method_not_allowed" }, 405);
    }

    // CORS من أصل الموقع بس
    if (origin !== ALLOWED_ORIGIN) {
      return jsonResponse({ error: "origin_not_allowed" }, 403);
    }
    const cors = corsHeaders(origin);

    if (!env.FOOTBALL_TOKEN) {
      return jsonResponse({ error: "server_not_configured" }, 500, cors);
    }

    const url = new URL(request.url);
    if (!ALLOWED_PATHS.some((re) => re.test(url.pathname))) {
      return jsonResponse({ error: "path_not_allowed" }, 404, cors);
    }

    let upstream;
    try {
      upstream = await fetch(UPSTREAM + url.pathname + url.search, {
        method: "GET",
        headers: {
          "X-Auth-Token": env.FOOTBALL_TOKEN,
          "Accept": "application/json",
        },
        cf: { cacheTtl: 20, cacheEverything: false },
      });
    } catch (err) {
      return jsonResponse({ error: "upstream_unreachable" }, 502, cors);
    }

    const headers = new Headers(cors);
    headers.set("Content-Type", upstream.headers.get("Content-Type") || "application/json; charset=utf-8");
    headers.set("Cache-Control", "no-store");
    const left = upstream.headers.get("X-Requests-Available-Minute");
    if (left) headers.set("X-Requests-Available-Minute", left);

    return new Response(upstream.body, { status: upstream.status, headers });
  },
};
