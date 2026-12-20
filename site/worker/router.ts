import { handleDocsMcpRequest, MCP_ENDPOINT_PATH, MCP_SERVER_CARD_PATH } from './docs-mcp';

export interface FetchBinding { fetch(request: Request): Promise<Response> }
export interface RateLimitBinding { limit(options: {key:string}): Promise<{success:boolean}> }
export interface SiteEnv { ASSETS: FetchBinding; BUILDER?: FetchBinding; STUDIO_ROUTE_VERSIONS?:string; COMPOSE_INGRESS_LIMIT?:RateLimitBinding; HEALTH_INGRESS_LIMIT?:RateLimitBinding; COMPOSE_IP_LIMIT?:RateLimitBinding; HEALTH_IP_LIMIT?:RateLimitBinding }
/** Normalize only syntactically valid Cloudflare client IPs; never log the result. */
function clientIp(value:string|null):string|null {
  if(!value || value.length>45 || value.trim()!==value) return null;
  if(/^(?:\d{1,3}\.){3}\d{1,3}$/.test(value)){const parts=value.split('.').map(Number);return parts.every(n=>n>=0&&n<=255)&&parts.join('.')===value?value:null}
  if(!/^[0-9a-f:.]+$/i.test(value)||!value.includes(':'))return null;
  try {const host=new URL(`http://[${value}]/`).hostname;return host.startsWith('[')&&host.endsWith(']')?host.slice(1,-1):null}catch{return null}
}
const studioKitHeader = 'X-Revido-Studio-Kit';
const versionOverrideHeader = 'Cloudflare-Workers-Version-Overrides';
const versionedRoutes = new Set(['/api/studio-manifest','/api/health','/api/compose','/api/share']);
const kitVersionPattern = /^\d+\.\d+\.\d+$/;
const workerVersionPattern = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;

/** Clients identify their Kit protocol. Only this Worker's configuration can identify a Worker version. */
function resolveStudioRoute(request:Request, path:string, settings:string):{workerVersion:string}|{status:409|503} {
  try {
    const config = JSON.parse(settings) as {defaultKit:string;legacyKit:string;versions:Record<string,string>};
    const {defaultKit,legacyKit,versions} = config;
    if (!versions || !kitVersionPattern.test(defaultKit) || !kitVersionPattern.test(legacyKit)
      || !Object.hasOwn(versions,defaultKit) || !Object.hasOwn(versions,legacyKit)
      || !Object.entries(versions).every(([kit,worker])=>kitVersionPattern.test(kit)&&typeof worker==='string'&&workerVersionPattern.test(worker))) return {status:503};
    const requested = versionedRoutes.has(path) ? request.headers.get(studioKitHeader) : null;
    // Existing tabs predate the version header. Their same-origin API fetches still use the legacy protocol.
    const previousClient = versionedRoutes.has(path) && request.headers.get('Sec-Fetch-Site')==='same-origin';
    const kit = requested ?? (previousClient ? legacyKit : defaultKit);
    return Object.hasOwn(versions,kit) ? {workerVersion:versions[kit]!} : {status:409};
  } catch {
    return {status:503};
  }
}
/** Forwards only studio/API paths; the private binding cannot be addressed by browsers. */
export async function routeRequest(request: Request, env: SiteEnv): Promise<Response> {
  const path = new URL(request.url).pathname;
  if (path === MCP_ENDPOINT_PATH || path === MCP_SERVER_CARD_PATH) {
    return handleDocsMcpRequest(request, env.ASSETS);
  }
  if (path === '/api/country') {
    const headers = {'Cache-Control': 'private, no-store'};
    if (request.method !== 'GET') return new Response(null, {status:405, headers:{...headers, Allow:'GET'}});
    const country = (request as Request & {cf?: {country?: string}}).cf?.country;
    return Response.json({country: country && country !== 'XX' && /^[A-Z]{2}$/.test(country) ? country : null}, {headers});
  }
  if (path.startsWith('/api/') || path.startsWith('/studio-assets/')) {
    if (!env.BUILDER) return new Response('Studio unavailable', {status:503, headers:{'Cache-Control':'no-store'}});
    // First bound each client, then apply a coarse per-location cap. Raw IPs
    // are sent only as Cloudflare limiter keys and never logged or stored here.
    const protectedRoute = path === '/api/compose' ? ['compose',env.COMPOSE_IP_LIMIT,env.COMPOSE_INGRESS_LIMIT] as const : path === '/api/health' ? ['health',env.HEALTH_IP_LIMIT,env.HEALTH_INGRESS_LIMIT] as const : path === '/api/share' ? ['share',env.HEALTH_IP_LIMIT,env.HEALTH_INGRESS_LIMIT] as const : path === '/api/data/npm-downloads' ? ['npm-downloads',env.HEALTH_IP_LIMIT,env.HEALTH_INGRESS_LIMIT] as const : undefined;
    let normalizedIp:string|null=null;
    if(protectedRoute){
      const [key,ipLimiter,aggregateLimiter]=protectedRoute;const ip=clientIp(request.headers.get('CF-Connecting-IP'));normalizedIp=ip;
      if(!ip||!ipLimiter||!aggregateLimiter)return new Response('Studio unavailable',{status:503,headers:{'Cache-Control':'no-store'}});
      try {
        for(const [limiter,limitKey] of [[ipLimiter,`${key}:${ip}`],[aggregateLimiter,key]] as const){const decision=await limiter.limit({key:limitKey});if(!decision||typeof decision.success!=='boolean')throw Error('invalid rate decision');if(!decision.success)return new Response('Too many requests',{status:429,headers:{'Cache-Control':'no-store','Retry-After':'60'}});}
      } catch {return new Response('Studio unavailable',{status:503,headers:{'Cache-Control':'no-store'}})}
    }
    const headers = new Headers(request.headers);
    headers.delete('X-Revido-Trusted-Client-IP');
    headers.delete(studioKitHeader);
    headers.delete(versionOverrideHeader);
    if (env.STUDIO_ROUTE_VERSIONS !== undefined) {
      const route = resolveStudioRoute(request,path,env.STUDIO_ROUTE_VERSIONS);
      if ('status' in route) return new Response('Studio unavailable',{status:route.status,headers:{'Cache-Control':'no-store'}});
      headers.set(versionOverrideHeader,`revido-kit-builder-production="${route.workerVersion}"`);
    }
    const ip = protectedRoute ? normalizedIp : request.headers.get('CF-Connecting-IP');
    if (ip) headers.set('X-Revido-Trusted-Client-IP', ip);
    return env.BUILDER.fetch(new Request(request,{headers}));
  }
  if(path==='/share'||path==='/share/') {const response=await env.ASSETS.fetch(request);const headers=new Headers(response.headers);headers.set('Referrer-Policy','no-referrer');headers.set('X-Robots-Tag','noindex, nofollow');headers.set('Cache-Control','no-store');return new Response(response.body,{status:response.status,statusText:response.statusText,headers});}
  return env.ASSETS.fetch(request);
}
