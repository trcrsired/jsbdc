export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // The app only exists at the root. /index.html is the same file; allow it.
    if (url.pathname === '/' || url.pathname === '/index.html') {
      return env.ASSETS.fetch(request);
    }

    const response = await env.ASSETS.fetch(request);
    const type = response.headers.get('content-type') || '';

    // Cloudflare Pages may return index.html with status 200 for unknown paths.
    // Do not let that turn arbitrary paths into the app.
    if (response.status >= 300 && response.status < 400) {
      return new Response('Not Found', {
        status: 404,
        headers: { 'content-type': 'text/plain; charset=utf-8' },
      });
    }

    if (response.status === 200 && type.includes('text/html')) {
      return new Response('Not Found', {
        status: 404,
        headers: { 'content-type': 'text/plain; charset=utf-8' },
      });
    }

    return response;
  },
};
