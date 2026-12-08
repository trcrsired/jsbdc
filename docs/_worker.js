export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const cors = {
      'access-control-allow-origin': '*',
      'access-control-allow-methods': 'GET,OPTIONS',
      'access-control-allow-headers': '*',
    };

    if (url.pathname === '/api/voice') {
      if (request.method === 'OPTIONS') {
        return new Response(null, { status: 204, headers: cors });
      }
      if (request.method !== 'GET') {
        return new Response('Method Not Allowed', { status: 405, headers: cors });
      }
      const word = (url.searchParams.get('word') || '').trim();
      if (!word || word.length > 300) {
        return new Response('Bad word', { status: 400, headers: cors });
      }
      const requested = url.searchParams.get('le');
      const language = requested === 'ja' || requested === 'ru' ? requested : 'en';
      const type = url.searchParams.get('type') === '1' ? '1' : '2';
      const target = `https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(word)}&type=${type}${
        language === 'en' ? '' : `&le=${language}`
      }`;
      try {
        const upstream = await fetch(target, {
          headers: { 'user-agent': 'Mozilla/5.0' },
        });
        if (!upstream.ok) {
          return new Response('No audio', { status: 404, headers: cors });
        }
        return new Response(upstream.body, {
          status: 200,
          headers: {
            ...cors,
            'content-type': upstream.headers.get('content-type') || 'audio/mpeg',
            'cache-control': 'public, max-age=31536000',
          },
        });
      } catch {
        return new Response('Audio proxy failed', { status: 502, headers: cors });
      }
    }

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
