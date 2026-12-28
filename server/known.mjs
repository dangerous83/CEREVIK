/* What the website says about us (server/facts.mjs), as the two agents read it: the one on WhatsApp (wa-brain.mjs) and the one in the panel
   (agent-knowledge.mjs). It needs no other file of the server, so whoever comes first can read it. */
import { FACTS } from './facts.mjs';

/** Names the agents never bring up (the owner's wish). They are taken out of what they read, and a chat message with one of them is not sent. */
const BARRED = /itsec|secure\s?visa|\bkoll\b|malath|tabby|emirates\s?nbd|سكيور\s?فيزا|ملاذ|تابي|الإمارات دبي الوطني/i;
export const known = FACTS.split('\n').map(line => !BARRED.test(line) ? line : /^Q: /.test(line) ? '' : line.split(/(?<=[,;]) /).filter(part => !BARRED.test(part)).join(' ')).filter((line, i, all) => line && !BARRED.test(line) || all[i] === '').join('\n');
export const barred = text => BARRED.test(text);
