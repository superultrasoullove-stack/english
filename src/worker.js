export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== '/api/progress') return env.ASSETS.fetch(request);
    const k = url.searchParams.get('k') || '';
    if (!/^[0-9a-f]{64}$/.test(k)) return new Response('bad key', { status: 400 });
    if (request.method === 'GET') {
      const v = await env.PROGRESS.get(k);
      return new Response(v || 'null', { headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
    }
    if (request.method === 'PUT') {
      const body = await request.text();
      if (body.length > 20000) return new Response('too big', { status: 413 });
      try { JSON.parse(body); } catch (e) { return new Response('bad json', { status: 400 }); }
      await env.PROGRESS.put(k, body);
      return new Response('ok');
    }
    return new Response('method not allowed', { status: 405 });
  }
};
