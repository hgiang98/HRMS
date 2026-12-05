export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname !== '/api/config') return new Response('Not found', {status:404});
    if (!env.SUPABASE_URL || !env.SUPABASE_PUBLISHABLE_KEY) return new Response('Chưa cấu hình Supabase', {status:503});
    return Response.json({url:env.SUPABASE_URL,key:env.SUPABASE_PUBLISHABLE_KEY});
  }
};
