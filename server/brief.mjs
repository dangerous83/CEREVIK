/* The extra questions of the campaign pages (src/pages/campaigns). The form sends them as `brief`: a short English name and the answer. Only the
   names in this list are saved, each cut to its longest length, so nobody can fill the inbox with fields of their own.
   tools/check-campaigns.mjs makes sure that every question of the pages stands here. */
const SHORT = ['Property type', 'Location', 'Video duration', 'Available materials', 'Campaign for', 'Shown on', 'Languages', 'Launch date', 'Confidentiality', 'Photos of', 'Number of dishes', 'Used for', 'Menu design', 'Preferred date',
  'Way of working', 'Kind of film', 'Position', 'Company website', 'Services of interest', 'Monthly workload', 'Preferred contact', 'Style', 'Product type', 'Number of products', 'Sold on', 'Product link',
  'Partnership type', 'Country', 'City', 'LinkedIn', 'Company size', 'Industry', 'Target markets', 'Meeting time'];
export const BRIEF = new Map([...SHORT.map(name => [name, 300]), ['Can contribute', 600], ['Expects from CEREVIK', 600]]);
const clean = (value, max) => String(value).replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);

/** What of the sent answers may be saved. Null when there is nothing. */
export function briefOf(sent) {
  if (!sent || typeof sent !== 'object' || Array.isArray(sent)) return null;
  const own = [...BRIEF].filter(([name]) => typeof sent[name] === 'string').map(([name, max]) => [name, clean(sent[name], max)]).filter(([, value]) => value);
  return own.length ? Object.fromEntries(own) : null;
}
/** The same answers as one text, for the file with every message. */
export const briefText = brief => brief ? Object.entries(brief).map(([name, value]) => `${name}: ${value}`).join('\n') : '';
