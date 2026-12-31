// OpenNext owns Next routes. Its image binding bypasses Next's headers().
import next from "./.open-next/worker.js";
export * from "./.open-next/worker.js";

const worker = {
  ...next,
  async fetch(request, env, context) {
    const response = await next.fetch(request, env, context);
    if (new URL(request.url).pathname !== "/_next/image") return response;

    const copy = new Response(response.body, response);
    copy.headers.set("X-Content-Type-Options", "nosniff");
    copy.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
    copy.headers.set("X-Frame-Options", "DENY");
    copy.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
    return copy;
  }
};

export default worker;
