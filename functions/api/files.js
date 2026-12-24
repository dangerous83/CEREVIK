import { initialise } from '../../server/analytics.mjs';
import { receiveFile } from '../../server/files.mjs';
// One file of a project brief at a time, right after the brief itself was saved.
export async function onRequest(context) {
  try { if (context.env.ANALYTICS_DB) await initialise(context.env.ANALYTICS_DB); } catch { /* receiveFile answers for a store that is down. */ }
  return receiveFile(context);
}
