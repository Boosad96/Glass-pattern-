import { routeB, type RouteBEnv } from '../../lib/route-b';
export const onRequest: PagesFunction<RouteBEnv> = (context) =>
  routeB(context.request, context.env, (job) => context.waitUntil(job));
