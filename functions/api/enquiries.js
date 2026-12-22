const ENQUIRIES_KEY = "enquiries";
const MAX_ENQUIRIES = 500;

const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store"
};

const cleanText = (v, max = 300) =>
  String(v ?? "")
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .trim()
    .slice(0, max);

function isAuthorized(request, env) {
  if (!env.ADMIN_TOKEN) return true;
  const provided = request.headers.get("X-Admin-Token") || "";
  return provided.length > 0 && provided === env.ADMIN_TOKEN;
}

export async function onRequestGet({ request, env }) {
  if (!env.SITE_DATA) {
    return new Response(JSON.stringify({ source: "kv-missing", items: [] }), {
      status: 200,
      headers: JSON_HEADERS
    });
  }

  if (!isAuthorized(request, env)) {
    return new Response(JSON.stringify({ error: "Unauthorized. Provide a valid Admin Token." }), {
      status: 401,
      headers: JSON_HEADERS
    });
  }

  const items = (await env.SITE_DATA.get(ENQUIRIES_KEY, "json")) || [];
  return new Response(JSON.stringify({ source: "kv", items: Array.isArray(items) ? items : [] }), {
    status: 200,
    headers: JSON_HEADERS
  });
}

export async function onRequestPost({ request, env }) {
  if (!env.SITE_DATA) {
    return new Response(JSON.stringify({ ok: false, error: "KV binding 'SITE_DATA' not configured." }), {
      status: 503,
      headers: JSON_HEADERS
    });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ ok: false, error: "Invalid JSON." }), {
      status: 400,
      headers: JSON_HEADERS
    });
  }

  const name = cleanText(body.name, 80);
  const email = cleanText(body.email, 120);
  const message = cleanText(body.message, 600);

  if (!name || !message) {
    return new Response(JSON.stringify({ ok: false, error: "Name and message are required." }), {
      status: 400,
      headers: JSON_HEADERS
    });
  }

  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return new Response(JSON.stringify({ ok: false, error: "Invalid email format." }), {
      status: 400,
      headers: JSON_HEADERS
    });
  }

  const entry = {
    id: `${Date.now()}`,
    name,
    email,
    message,
    createdAt: new Date().toISOString()
  };

  const existing = (await env.SITE_DATA.get(ENQUIRIES_KEY, "json")) || [];
  const next = [entry, ...(Array.isArray(existing) ? existing : [])].slice(0, MAX_ENQUIRIES);
  await env.SITE_DATA.put(ENQUIRIES_KEY, JSON.stringify(next));

  return new Response(JSON.stringify({ ok: true, entry }), {
    status: 201,
    headers: JSON_HEADERS
  });
}

export async function onRequestDelete({ request, env }) {
  if (!env.SITE_DATA) {
    return new Response(JSON.stringify({ error: "KV binding 'SITE_DATA' not configured." }), {
      status: 503,
      headers: JSON_HEADERS
    });
  }

  if (!isAuthorized(request, env)) {
    return new Response(JSON.stringify({ error: "Unauthorized." }), {
      status: 401,
      headers: JSON_HEADERS
    });
  }

  await env.SITE_DATA.put(ENQUIRIES_KEY, JSON.stringify([]));
  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: JSON_HEADERS
  });
}
