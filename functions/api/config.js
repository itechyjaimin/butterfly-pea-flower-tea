const CONFIG_KEY = "site-config";

const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store"
};

const isHex = (v) => /^#[0-9a-fA-F]{6}$/.test(String(v || "").trim());
const cleanText = (v, max = 300) =>
  String(v ?? "")
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .trim()
    .slice(0, max);

function sanitizeConfig(raw) {
  if (!raw || typeof raw !== "object") return {};
  const out = {};

  const textLimits = {
    brandName: 60,
    organicTag: 50,
    headlineTop: 50,
    headlineAccent: 50,
    subtitle: 140,
    intro: 320,
    whatsappDisplay: 30,
    whatsappMessage: 240,
    emailPrimary: 120,
    emailSecondary: 120,
    websiteDisplay: 100,
    ingredients: 120,
    netWeight: 40,
    bestBefore: 100,
    storage: 100,
    fssai: 30,
    companyName: 80,
    reviewsKicker: 60,
    reviewsTitle: 100,
    reviewsDesc: 220
  };

  for (const [key, max] of Object.entries(textLimits)) {
    if (key in raw) out[key] = cleanText(raw[key], max);
  }

  if ("whatsappNumber" in raw) {
    out.whatsappNumber = String(raw.whatsappNumber || "").replace(/\D/g, "").slice(0, 15);
  }

  if ("websiteUrl" in raw) {
    try {
      const u = new URL(String(raw.websiteUrl || "").trim());
      if (u.protocol === "https:" || u.protocol === "http:") out.websiteUrl = u.href;
    } catch {
      /* ignore invalid url */
    }
  }

  for (const colorKey of ["primaryColor", "lavenderColor", "bgColor", "inkColor"]) {
    if (isHex(raw[colorKey])) out[colorKey] = String(raw[colorKey]).toUpperCase();
  }

  for (const boolKey of ["showBenefits", "showBrew", "showSpecs", "showReviews", "showEnquiry", "showFloatingWa"]) {
    if (typeof raw[boolKey] === "boolean") out[boolKey] = raw[boolKey];
  }

  if (Array.isArray(raw.reviews)) {
    out.reviews = raw.reviews.slice(0, 20).map((item) => {
      const r = Number.parseInt(item && item.rating, 10);
      const rating = Number.isFinite(r) ? Math.min(5, Math.max(1, r)) : 5;
      return {
        name: cleanText(item && item.name, 60) || "Customer",
        location: cleanText(item && item.location, 60),
        rating,
        text: cleanText(item && item.text, 320)
      };
    }).filter((item) => item.text.length > 0);
  }

  out.updatedAt = new Date().toISOString();
  return out;
}

function isAuthorized(request, env) {
  if (!env.ADMIN_TOKEN) return true;
  const provided = request.headers.get("X-Admin-Token") || "";
  return provided.length > 0 && provided === env.ADMIN_TOKEN;
}

export async function onRequestGet({ env }) {
  if (!env.SITE_DATA) {
    return new Response(JSON.stringify({ source: "kv-missing", config: null }), {
      status: 200,
      headers: JSON_HEADERS
    });
  }

  const stored = await env.SITE_DATA.get(CONFIG_KEY, "json");
  return new Response(JSON.stringify({ source: stored ? "kv" : "empty", config: stored || null }), {
    status: 200,
    headers: JSON_HEADERS
  });
}

export async function onRequestPut({ request, env }) {
  if (!env.SITE_DATA) {
    return new Response(JSON.stringify({ error: "Cloudflare KV binding 'SITE_DATA' is not configured." }), {
      status: 503,
      headers: JSON_HEADERS
    });
  }

  if (!isAuthorized(request, env)) {
    return new Response(JSON.stringify({ error: "Unauthorized. Provide a valid Admin Token." }), {
      status: 401,
      headers: JSON_HEADERS
    });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON body." }), {
      status: 400,
      headers: JSON_HEADERS
    });
  }

  const clean = sanitizeConfig(body);
  await env.SITE_DATA.put(CONFIG_KEY, JSON.stringify(clean));

  return new Response(JSON.stringify({ ok: true, config: clean }), {
    status: 200,
    headers: JSON_HEADERS
  });
}
