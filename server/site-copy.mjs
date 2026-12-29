// Shared by the preview, GitHub publisher and static build. The model never writes markup.
const decode = s => s.replace(/&(?:amp|quot|lt|gt|#39|#x27|apos);/g, name =>
  ({ '&amp;':'&', '&quot;':'"', '&lt;':'<', '&gt;':'>', '&#39;':"'", '&#x27;':"'", '&apos;':"'" })[name]);
const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const graph = /<script type="application\/ld\+json">(.+?)<\/script>/;
const title = /<title>([^<]*)<\/title>/, description = /<meta name="description" content="([^"]*)">/;
export const limits = { title: 100, description: 250, intro: 420 };
export const labels = { title: 'Search title', description: 'Search description', intro: 'Page copy' };

function intro(html) {
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] || '';
  // Only plain editorial copy. Never touch credits, transcripts, legal notices or interactive elements.
  const matches = [...main.matchAll(/<p(?: class="(?:lead|page-hero__lead|pr-top__lead)"(?: data-reveal)?)?>([^<\n]{35,420})<\/p>/g)];
  return matches.find(m => (m[0].startsWith('<p class="') || main.slice(0,m.index).trimEnd().endsWith('</h1>')) &&
    !/NEXO TV|own(?:er|s|ership)|copyright|الملكية|حقوق|ملك لـ|@|https?:/i.test(m[1]) && html.indexOf(m[0]) === html.lastIndexOf(m[0]));
}
export function inspectCopy(html) {
  const name = html.match(title), summary = html.match(description), paragraph = intro(html);
  if (!name || !summary || !graph.test(html) || !html.includes('<meta name="robots" content="index,')) throw Error('Page format changed');
  return { title: decode(name[1]), description: decode(summary[1]), ...(paragraph && { intro: decode(paragraph[1]) }) };
}
export function validValue(field, value) {
  return Object.hasOwn(limits,field) && typeof value === 'string' && value.trim() === value &&
    value.length >= (field === 'intro' ? 35 : 3) && value.length <= limits[field] && !/[<>\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/.test(value);
}
export function applyCopy(html, edits, date) {
  const before = inspectCopy(html);
  for (const [field,{from,to}] of Object.entries(edits)) {
    if (!validValue(field,to) || before[field] !== from) throw Error('Review website copy for ' + field);
    const value = escape(to);
    if (field === 'intro') {
      const p = intro(html);
      html = html.replace(p[0], () => p[0].replace(p[1], () => value));
    } else {
      html = field === 'title' ? html.replace(title, () => '<title>'+value+'</title>') :
        html.replace(description, () => '<meta name="description" content="'+value+'">');
      for (const prefix of ['property="og:', 'name="twitter:']) {
        const head = '<meta '+prefix+field+'" content="';
        const tag = html.split(head);
        if (tag.length !== 2 || !tag[1].includes('">')) throw Error('Missing social tag');
        html = tag[0]+head+value+tag[1].slice(tag[1].indexOf('">'));
      }
    }
  }
  return html.replace(graph, (_,json) => {
    const data = JSON.parse(json);
    const page = data['@graph'].find(x => x['@id']?.endsWith('#webpage'));
    if (!page) throw Error('Missing page schema');
    if (edits.title) page.name = edits.title.to;
    if (edits.description) page.description = edits.description.to;
    if (date) page.dateModified = date;
    return '<script type="application/ld+json">'+JSON.stringify(data).replaceAll('<','\\u003c')+'</script>';
  });
}
export const dateText = html => [/<title>[\s\S]*?<\/title>/, /<meta name="description"[^>]*>/, /<main\b[\s\S]*<\/main>/]
  .map(r => html.match(r)?.[0] || '').join('').replace(/\?v=[0-9a-f]+/g, '').replace(/\s+/g, ' ');
