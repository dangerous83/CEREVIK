import { handleAnalytics } from '../../server/analytics.mjs';
import { handleFilms } from '../../server/films.mjs';

export async function onRequest(context) {
  if (new URL(context.request.url).pathname.startsWith('/api/films/')) return handleFilms(context);
  return handleAnalytics(context);
}
