/* The sales handbook for the team, at /sales. The colleagues in sales sign in there with a password of their own (team-door.mjs) and get the
   handbook and nothing else: no messages of clients, no numbers, no ads, no settings. There is no password now, so the door is closed:
   the owner took the box for it out of the panel (28 December 2026). The POST to /api/sales below would still set one. */
import { handbookFile, handbookText } from './handbook.mjs';
import { teamDoor } from './team-door.mjs';

export const SALES_COOKIE = '__Host-cerevik_sales';
const door = teamDoor({ id: 'sales', cookie: SALES_COOKIE, table: 'sales_sessions', lock: 'sales:lock' });
const ready = new WeakMap();
function prepare(db) {
  if (!ready.has(db)) ready.set(db, db.prepare(door.schema).run().catch(error => { ready.delete(db); throw error; }));
  return ready.get(db);
}

/** Everything under /api/sales. `tools` are the sign-in helpers of analytics.mjs; `owner` says that the panel's own session is open. */
export async function handleSales({ request, env, url }, db, now, route, tools) {
  const { json, bodyJSON, owner } = tools; await prepare(db);
  const team = await door.knows(request, db, now, tools);
  if (request.method === 'GET') {
    if (!['/api/sales', '/api/sales/handbook', '/api/sales/handbook/file'].includes(route)) return json({ error: 'Method not allowed' }, 405);
    // The owner may look at the page too, without the password of the team.
    if (!owner && !team) return json({ error: 'Please sign in.', open: await door.isOpen(db) }, 401);
    if (route.endsWith('/file')) return handbookFile(env, url);
    if (route.endsWith('/handbook')) return handbookText(env, url);
    if (owner && url.searchParams.get('as') === 'owner') return json({ who: 'owner', lock: await door.state(db, now), before: await door.everOpen(db) });
    return json({ who: team ? 'team' : 'owner' });
  }
  const data = await bodyJSON(request); if (!data || typeof data !== 'object') throw new Error('Invalid request');
  if (route === '/api/sales/login') return door.login(db, now, data.password, tools);
  if (route === '/api/sales/logout') return door.logout(request, db, tools);
  if (route !== '/api/sales') return json({ error: 'Method not allowed' }, 405);
  if (!owner) return json({ error: team ? 'Only the owner can do this.' : 'Please sign in.' }, team ? 403 : 401);
  const done = data.action === 'password' ? await door.setPassword(env, db, now, data.password) : data.action === 'close' ? await door.close(db, now) : { error: 'Unknown action.' };
  return json(done, done.error ? 400 : 200);
}
