import { handleAnalytics } from '../../server/analytics.mjs';

export async function onRequest(context) {
  return handleAnalytics(context);
}
