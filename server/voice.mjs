/* The voice of the AI agent: the owner's own ElevenLabs account. The key is pasted once into the panel and stays in the database. It never
   goes to a browser and never into a message. ElevenLabs gets the words that are spoken, and nothing else.
   Nothing is asked for but the text and the model: how a voice sounds is what the owner set for it in ElevenLabs. */
const API = 'https://api.elevenlabs.io';
/* Tried in this order. The first answers fastest and speaks more than ninety languages. The second is older, for an account that lacks it. */
const MODELS = ['eleven_v4_turbo', 'eleven_flash_v2_5'];
/** The sound comes as plain numbers (16 bit, one channel), so a browser plays the first piece while the rest is still on its way. */
export const RATE = 24000;

/** ElevenLabs cannot speak now. `code` says why, the message says it to the owner in plain words. */
export class Mute extends Error { constructor(code, message) { super(message); this.code = code; } }

const WHERE = 'In ElevenLabs press MCP and API in the menu on the left, then API Keys, then Create Key.';
const REASONS = [
  // Out of credits also comes as "401", so what ElevenLabs writes is read before the number.
  [/unusual_activity/, 'refused', 'ElevenLabs does not let free accounts speak on a website. With a paid plan of ElevenLabs it works, also with the smallest one.'],
  [/quota|insufficient_credits|credits?_(?:exceeded|exhausted)|character_limit/, 'empty', 'Your ElevenLabs credits are used up for this month.'],
  [/missing_permission/, 'permission', 'This key may not do everything the agent needs. In ElevenLabs open the key, set Text to Speech to "Access" and Voices to "Read", and save it.'],
  [/paid_plan|payment|subscription|upgrade|only_for_creator|free_users/, 'plan', 'This voice needs a paid plan of ElevenLabs. Choose another voice, or change your plan there.'],
  [/voice.*(?:not_found|exist|invalid|expired|disabled|retired|deprecated|removed|deleted|unavailable|not_available|discontinued|denied|sunset)|(?:invalid|expired|retired|deprecated|unavailable|discontinued)_voice/, 'voice', 'This voice is not in your ElevenLabs account any more. Please choose another one.'],
  [/invalid_api_key|api_key/, 'key', `ElevenLabs does not accept this key. ${WHERE}`],
  [/too_many_concurrent|system_busy|rate_limit/, 'busy', 'ElevenLabs is busy right now.'],
  [/model/, 'model', 'This ElevenLabs account cannot use the model for speaking.']
];
function reason(status, answer, key) {
  const d = answer?.detail ?? answer ?? {}, first = Array.isArray(d) ? d[0] : d, named = [first?.code, first?.status, first?.type].filter(v => typeof v === 'string').join(' ').toLowerCase(), said = String(first?.message ?? first?.msg ?? (typeof d === 'string' ? d : '')).split(key).join('…').replace(/\s+/g, ' ').slice(0, 160);
  for (const [pattern, code, text] of REASONS) if (pattern.test(named)) return new Mute(code, text);
  if (status === 402) return new Mute('plan', REASONS[3][2]);
  if (status === 401) return new Mute(...(/quota|credits/i.test(said) ? REASONS[1] : REASONS[5]).slice(1));
  if (status === 429) return new Mute('busy', REASONS[6][2]);
  if (status === 404) return new Mute('voice', REASONS[4][2]);
  if (/model/i.test(said) && status < 500) return new Mute('model', REASONS[7][2]);
  return new Mute(status >= 500 ? 'away' : 'other', status >= 500 ? 'ElevenLabs has a problem right now.' : `ElevenLabs said no (${status})${said ? `: ${said}` : '.'}`);
}
async function call(key, path, init = {}, wait = 12000, signal) {
  let response; const late = AbortSignal.timeout(wait);
  try { response = await fetch(`${API}${path}`, { ...init, headers: { 'xi-api-key': key, ...init.headers }, signal: signal ? AbortSignal.any([signal, late]) : late }); }
  catch (error) { if (signal?.aborted) throw error; throw new Mute('away', 'ElevenLabs did not answer.'); }
  if (response.ok) return response;
  throw reason(response.status, await response.json().catch(() => null), key);
}

/** Looks like a key? Whether it is a right one, only ElevenLabs knows. */
export const looksRight = key => /^[\x21-\x7e]{20,200}$/.test(key);
export const HELP = WHERE;

/** The voices of the account. Those the owner made or added stand first: they are the reason to connect an account. */
export async function voices(key) {
  const answer = await (await call(key, '/v2/voices?page_size=100&include_total_count=false')).json();
  const tongues = new Intl.DisplayNames(['en'], { type: 'language' }), word = v => { v = v.replace(/_/g, ' '); try { return /^[a-z]{2,3}$/.test(v) && tongues.of(v) || v; } catch { return v; } };
  const about = labels => ['gender', 'age', 'accent', 'language', 'descriptive', 'description', 'use_case'].map(k => k === 'accent' && typeof labels?.[k] === 'string' ? labels[k].replace(/^./, c => c.toUpperCase()) : labels?.[k]).filter(v => typeof v === 'string' && v).map(word).slice(0, 3).join(', ').slice(0, 90);
  return (answer.voices || []).filter(v => v?.voice_id).map(v => ({ id: String(v.voice_id), name: String(v.name || 'Voice without a name').slice(0, 80), mine: Boolean(v.category) && v.category !== 'premade', about: about(v.labels) }))
    .sort((a, b) => b.mine - a.mine || a.name.localeCompare(b.name));
}
export const looksLikeVoice = id => /^[A-Za-z0-9]{4,40}$/.test(id);
/** The name of one voice. A voice can speak without being in the list of the account, so without an answer it only has no name. */
export async function nameOf(key, id) {
  try { return String((await (await call(key, `/v1/voices/${encodeURIComponent(id)}`, {}, 6000)).json()).name || '').slice(0, 80) || 'the voice you chose'; } catch { return 'the voice you chose'; }
}
/** What is used of this month's credits. A key that may only speak does not say, and that is fine: null. */
export async function credits(key) {
  try { const s = await (await call(key, '/v1/user/subscription', {}, 6000)).json(); return { used: Number(s.character_count || 0), all: Number(s.character_limit || 0), back: Number(s.next_character_count_reset_unix || 0) * 1000, plan: String(s.tier || '').replace(/_/g, ' ').slice(0, 40) }; }
  catch { return null; }
}

/** Speaks one text. Gives back the running sound and the model that spoke. */
export async function speak({ key, voice, model }, text, signal) {
  const list = MODELS.includes(model) ? MODELS.slice(MODELS.indexOf(model)) : MODELS;
  for (const [i, id] of list.entries()) {
    try {
      const r = await call(key, `/v1/text-to-speech/${encodeURIComponent(voice)}/stream?output_format=pcm_${RATE}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text, model_id: id }) }, 40000, signal);
      return { sound: r.body, model: id };
    } catch (error) { if (error.code !== 'model' || i === list.length - 1) throw error; }
  }
}
