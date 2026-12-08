export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Use a clean request for static assets. Browser/service-worker requests
    // can carry headers that make the Pages SPA fallback return index.html
    // for real files such as app.js.
    const cleanRequest = new Request(url.toString(), {
      method: request.method,
      headers: { Accept: '*/*' },
    });
    const response = await env.ASSETS.fetch(cleanRequest);

    // The app exists only at the root.
    if (url.pathname === '/' || url.pathname === '/index.html') {
      return response;
    }

    const type = response.headers.get('content-type') || '';

    // Do not let the SPA fallback turn arbitrary paths into the app.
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
