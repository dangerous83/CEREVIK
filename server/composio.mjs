/* Composio, for the searches of Trends. The key of a personal account (ck_, on its page "Sessions & API Key") opens the MCP address below:
   its tools are asked for with JSON-RPC, and the paid ones are charged to the wallet of that account. */
const CONNECT = 'https://connect.composio.dev/mcp';
export const personal = key => /^ck_[A-Za-z0-9_-]{8,300}$/.test(key || '');
const hide = (text, key) => String(text).split(key).join('…').slice(0, 300);
const rooms = new Map(); // One opened session for each key, while this Worker stays awake.
async function mcp(key, body, room = '') {
  let response, text;
  try {
    response = await fetch(CONNECT, { method: 'POST', headers: { 'x-consumer-api-key': key, 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', 'MCP-Protocol-Version': '2025-06-18', ...(room ? { 'Mcp-Session-Id': room } : {}) }, body: JSON.stringify({ jsonrpc: '2.0', ...body }), signal: AbortSignal.timeout(28000) });
    text = await response.text();
  } catch { throw Object.assign(new Error('Composio did not answer.'), { lost: true }); }
  if (response.status === 401 || response.status === 403) throw Object.assign(new Error('Composio does not accept the key.'), { composio: 401, refused: true });
  if (!response.ok) throw Object.assign(new Error(`Composio answered ${response.status}.`), { composio: response.status, code: response.status, lost: true });
  // The answer is plain JSON or a stream of events; in a stream, the one with our number is the answer.
  const answers = /event-stream/.test(response.headers.get('Content-Type') || '') ? text.split(/\r?\n\r?\n/).map(e => e.split(/\r?\n/).filter(l => l.startsWith('data:')).map(l => l.slice(5).trim()).join('\n')) : [text];
  const answer = answers.map(t => { try { return JSON.parse(t); } catch { return null; } }).find(x => x && x.id === body.id) || {};
  if (body.id && !answer.result) throw Object.assign(new Error(hide(answer.error?.message || 'Composio gave no answer.', key)), { lost: true });
  return { result: answer.result || {}, room: response.headers.get('Mcp-Session-Id') || room };
}
export async function enter(key, fresh) {
  if (!fresh && rooms.has(key)) return rooms.get(key);
  const { room } = await mcp(key, { id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'cerevik-trends', version: '1.0' } } });
  if (room) await mcp(key, { method: 'notifications/initialized' }, room);
  rooms.clear(); rooms.set(key, room);
  return room;
}
/** Runs one of Composio's tools with a personal key. A session that ended is opened again: it was refused before anything ran. */
export async function tool(key, name, args) {
  const call = async fresh => mcp(key, { id: 2, method: 'tools/call', params: { name, arguments: args } }, await enter(key, fresh));
  let answer; try { answer = await call(false); } catch (e) { if (![400, 404].includes(e.composio)) throw e; answer = await call(true); }
  const text = (answer.result.content || []).map(c => c.text || '').join(''); let data;
  try { data = JSON.parse(text.slice(text.indexOf('{'))); } catch { data = null; }
  if (!data || data.successful === false || answer.result.isError) {
    throw new Error(hide(data?.error || text || 'Composio gave no answer.', key));
  }
  return data.data || {};
}
