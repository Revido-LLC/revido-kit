export interface FetchBinding { fetch(request: Request): Promise<Response> }
export interface RateLimitBinding { limit(options: {key:string}): Promise<{success:boolean}> }
export interface SiteEnv { ASSETS: FetchBinding; BUILDER?: FetchBinding; COMPOSE_INGRESS_LIMIT?:RateLimitBinding; HEALTH_INGRESS_LIMIT?:RateLimitBinding }
/** Forwards only studio/API paths; the private binding cannot be addressed by browsers. */
export async function routeRequest(request: Request, env: SiteEnv): Promise<Response> {
  const path = new URL(request.url).pathname;
  if (path.startsWith('/api/') || path.startsWith('/studio-assets/')) {
    if (!env.BUILDER) return new Response('Studio unavailable', {status:503, headers:{'Cache-Control':'no-store'}});
    // Constant keys provide an approximate per-location shield before traffic
    // reaches the global Durable Object. Never expose IPs or prompts as keys.
    const protectedRoute = path === '/api/compose' ? ['compose',env.COMPOSE_INGRESS_LIMIT] as const : path === '/api/health' ? ['health',env.HEALTH_INGRESS_LIMIT] as const : undefined;
    if(protectedRoute){
      const [key,limiter]=protectedRoute;
      if(!limiter) return new Response('Studio unavailable',{status:503,headers:{'Cache-Control':'no-store'}});
      try { const decision=await limiter.limit({key});if(!decision||typeof decision.success!=='boolean')throw Error('invalid rate decision');if(!decision.success)return new Response('Too many requests',{status:429,headers:{'Cache-Control':'no-store','Retry-After':'60'}}); }
      catch { return new Response('Studio unavailable',{status:503,headers:{'Cache-Control':'no-store'}}); }
    }
    const headers = new Headers(request.headers);
    headers.delete('X-Revido-Trusted-Client-IP');
    const ip = request.headers.get('CF-Connecting-IP');
    if (ip) headers.set('X-Revido-Trusted-Client-IP', ip);
    return env.BUILDER.fetch(new Request(request,{headers}));
  }
  if(path==='/share'||path==='/share/') {const response=await env.ASSETS.fetch(request);const headers=new Headers(response.headers);headers.set('Referrer-Policy','no-referrer');headers.set('X-Robots-Tag','noindex, nofollow');headers.set('Cache-Control','no-store');return new Response(response.body,{status:response.status,statusText:response.statusText,headers});}
  return env.ASSETS.fetch(request);
}
