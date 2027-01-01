import { byteRange } from './films.mjs';
import { limit, networkOf } from './guard.mjs';

export const HOME = 'https://www.cerevik.com';
const esc = x => String(x ?? '').replace(/[<>&"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const reply = (status,body='',type='text/plain',extra={}) => new Response(body,{status,headers:{
  'Content-Type':type+'; charset=utf-8','Cache-Control':'private, no-store',...extra
}});
export const key = (id,ext) => 'reach/'+id+'.'+ext;
export async function media(request,bucket,id,ext) {
  if(!bucket || !['mp4','jpg'].includes(ext)) return reply(404);
  const file=key(id,ext), meta=await bucket.head(file);
  if(!meta) return reply(404);
  let range;
  try { range=byteRange(request.headers.get('range'),meta.size); }
  catch { return reply(416,'','text/plain',{'Content-Range':'bytes */'+meta.size}); }
  const headers={'Content-Type':ext==='mp4'?'video/mp4':'image/jpeg','Accept-Ranges':'bytes',
    'Content-Length':String(range?.length ?? meta.size),'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'};
  if(range) headers['Content-Range']=`bytes ${range.offset}-${range.offset+range.length-1}/${meta.size}`;
  const obj=request.method==='HEAD'?null:await bucket.get(file,range?{range}:undefined);
  if(!obj && request.method!=='HEAD') return reply(404);
  return new Response(obj?.body ?? null,{status:range?206:200,headers});
}

const link = (r,ar) => (ar?'/ar':'')+'/watch/'+r.slug;
function info(row,ar) {
  const d=JSON.parse(row.live);
  const {title,description,transcript}=ar?d.ar:d;
  return {'@context':'https://schema.org','@type':'VideoObject',name:title,description,
    inLanguage:ar?'ar':'en',url:HOME+link(row,ar),thumbnailUrl:HOME+link(row,false)+'.jpg',
    contentUrl:HOME+link(row,false)+'.mp4',uploadDate:new Date(row.published).toISOString(),
    duration:'PT'+row.seconds+'S', ...(transcript?{transcript}:{}),
    publisher:{'@type':'Organization',name:'CEREVIK',url:HOME+'/'}};
}
function sitemap(rows) {
  const entries=rows.flatMap(r=>(JSON.parse(r.live).ar?[false,true]:[false]).map(ar=>{
    const v=info(r,ar);
    return `<url><loc>${v.url}</loc><lastmod>${new Date(r.changed).toISOString()}</lastmod><video:video>
<video:thumbnail_loc>${v.thumbnailUrl}</video:thumbnail_loc><video:title>${esc(v.name)}</video:title>
<video:description>${esc(v.description)}</video:description><video:content_loc>${v.contentUrl}</video:content_loc>
<video:duration>${r.seconds}</video:duration><video:publication_date>${v.uploadDate}</video:publication_date>
</video:video></url>`;
  }));
  return reply(200,`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">${entries.join('\n')}</urlset>`,'application/xml');
}
function watch(row,ar) {
  const d=JSON.parse(row.live);
  if(ar&&!d.ar) return reply(404);
  const v=info(row,ar), t=esc(v.name), desc=esc(v.description), prefix=ar?'/ar':'';
  return reply(200,`<!doctype html><html lang="${v.inLanguage}" dir="${ar?'rtl':'ltr'}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${t} | CEREVIK</title><meta name="description" content="${desc}">
<link rel="canonical" href="${v.url}">
${d.ar?`<link rel="alternate" hreflang="en" href="${HOME+link(row,false)}"><link rel="alternate" hreflang="ar" href="${HOME+link(row,true)}">`:''}
<meta property="og:type" content="video.other"><meta property="og:url" content="${v.url}">
<meta property="og:title" content="${t}"><meta property="og:description" content="${desc}">
<meta property="og:image" content="${v.thumbnailUrl}"><meta property="og:video" content="${v.contentUrl}">
<meta property="og:video:type" content="video/mp4"><meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="/assets/css/watch.css?v=1"><script defer src="/assets/js/watch.js?v=1"></script>
<script type="application/ld+json">${JSON.stringify(v).replace(/</g,'\\u003c')}</script></head>
<body><header><a href="${prefix}/" dir="ltr">CEREVIK</a><nav><a href="${prefix}/films">${ar?'الأفلام':'More films'}</a>
${d.ar?`<a href="${link(row,!ar)}">${ar?'English':'العربية'}</a>`:''}</nav></header>
<main><video controls playsinline preload="metadata" aria-label="${t}" poster="${link(row,false)}.jpg" src="${link(row,false)}.mp4"></video>
<section><div><h1>${t}</h1><p>${desc}</p></div>
<a data-enquire href="${prefix}/contact?utm_source=film&amp;utm_campaign=${row.slug}">${ar?'ناقش مشروعك معنا':'Discuss a project'} ↗</a></section>
${v.transcript?`<details><summary>${ar?'نص الفيديو':'Read the transcript'}</summary><p>${esc(v.transcript)}</p></details>`:''}
<label data-permission hidden><input type="checkbox"> ${ar?'السماح بإحصاءات مجهولة للمشاهدة والنقرات على هذه الصفحة':'Allow anonymous viewing and click counts on this page'}</label>
</main><footer><a href="${prefix}/privacy">${ar?'الخصوصية':'Privacy'}</a><a href="mailto:info@cerevik.com">info@cerevik.com</a></footer></body></html>`,'text/html');
}

// Only approved snapshots can be reached from these routes. No caller supplies an R2 key.
export async function reachPublic(request,env) {
  const url=new URL(request.url), map=url.pathname==='/video-sitemap.xml';
  const m=/^\/(ar\/)?watch\/([a-z0-9-]{1,90})(?:\.(jpg|mp4)|\/(event))?$/.exec(url.pathname);
  if(!map&&!m) return null;
  const db=env.ANALYTICS_DB;
  if(!db) return reply(503);
  if(m?.[4]) {
    if(request.method!=='POST'||request.headers.get('Origin')!==url.origin||request.headers.get('X-Watch')!=='1')return reply(403);
    const kind=url.searchParams.get('kind'), source=url.searchParams.get('source');
    if(!['start','finish','contact'].includes(kind)||!['linkedin','facebook','instagram','youtube','tiktok','threads','twitter','bluesky','other'].includes(source))return reply(400);
    const now=Date.now();
    if(!await limit(db,'watch:'+networkOf(request)+':'+Math.floor(now/60000),60,now+120000))return reply(429);
    await db.prepare(`INSERT INTO reach_stats (film,source,kind,n)
      SELECT id,?,?,1 FROM reach_films WHERE slug=? AND live IS NOT NULL
      ON CONFLICT(film,source,kind) DO UPDATE SET n=n+1`).bind(source,kind,m[2]).run();
    return reply(200);
  }
  if(!['GET','HEAD'].includes(request.method))return reply(405);
  const read='SELECT id,slug,live,published,changed,seconds FROM reach_films WHERE live IS NOT NULL';
  try {
    if(map) return sitemap((await db.prepare(read+' ORDER BY published DESC').all()).results);
    const row=await db.prepare(read+' AND slug=?').bind(m[2]).first();
    if(!row)return reply(404);
    if(m[3])return m[1]?reply(404):media(request,env.FILM_BUCKET,row.id,m[3]);
    return watch(row,!!m[1]);
  } catch(e) {
    if(/no such table: reach_films/i.test(e.message))return map?sitemap([]):reply(404);
    return reply(503);
  }
}

// Render links in the existing portfolio for both people and crawlers.
export async function filmLinks(page,db,ar) {
  try {
    const rows=(await db.prepare('SELECT slug,live FROM reach_films WHERE live IS NOT NULL ORDER BY published DESC').all()).results;
    if(!rows.length)return page;
    const links=rows.map(r=>{
      const d=JSON.parse(r.live), local=ar&&!!d.ar;
      return `<p class="lead"><a href="${link(r,local)}" dir="auto">${esc(local?d.ar.title:d.title)} ↗</a></p>`;
    });
    return new HTMLRewriter().on('.fh__head',{element(el){el.after(`<section><h2 class="h2">${ar?'أحدث الإعلانات':'Latest commercials'}</h2>${links.join('')}</section>`,{html:true});}}).transform(page);
  } catch {return page;}
}
