import { handleAPI, type Env } from '../lib/commerce';
export const onRequest: PagesFunction<Env> = ({ request, env }) => handleAPI(request, env);
