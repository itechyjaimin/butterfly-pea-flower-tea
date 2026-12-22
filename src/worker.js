import {
  onRequestGet as getConfig,
  onRequestPut as putConfig
} from "../functions/api/config.js";
import {
  onRequestGet as getEnquiries,
  onRequestPost as postEnquiry,
  onRequestDelete as deleteEnquiries
} from "../functions/api/enquiries.js";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;
    const method = request.method.toUpperCase();

    if (pathname === "/api/config") {
      if (method === "GET") return getConfig({ request, env });
      if (method === "PUT") return putConfig({ request, env });
      return new Response("Method Not Allowed", { status: 405 });
    }

    if (pathname === "/api/enquiries") {
      if (method === "GET") return getEnquiries({ request, env });
      if (method === "POST") return postEnquiry({ request, env });
      if (method === "DELETE") return deleteEnquiries({ request, env });
      return new Response("Method Not Allowed", { status: 405 });
    }

    return env.ASSETS.fetch(request);
  }
};
