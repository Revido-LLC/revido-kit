import { routeRequest, type SiteEnv } from './router';
export default { fetch(request: Request, env: SiteEnv): Promise<Response> { return routeRequest(request, env); } };
