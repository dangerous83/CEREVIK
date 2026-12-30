// CEREVIK's private GitHub App. No access token, app key or model credential goes back to the client.
import { meta, setMeta } from './mail.mjs';
export class SiteError extends Error {
  constructor(message, status = 400) { super(message); this.status = status; }
}
export const HOME = 'https://www.cerevik.com';
const OWNER = 'dangerous83', REPO = OWNER + '/CEREVIK', ROOT = '/repos/'+REPO, ID = 1493594089;
const APP = 'agent:github', key = session => APP+':state:'+session;
export const appOf = async db => JSON.parse(await meta(db,APP) || 'null');
export const install = app => 'https://github.com/apps/'+app.slug+'/installations/new';
const bytes = new TextEncoder();
const b64 = data => btoa(String.fromCharCode(...new Uint8Array(data))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
const encoded = object => b64(bytes.encode(JSON.stringify(object)));
const conflict = () => new SiteError('GitHub changed since this preview. Ask for a fresh draft before publishing.',409);

export async function github(path, token, method = 'GET', data, raw = false) {
  const headers = { 'User-Agent':'CEREVIK-Website-Editor', Accept:raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json' };
  if (token) headers.Authorization = 'Bearer '+token;
  if (data) headers['Content-Type'] = 'application/json';
  // The Pages compatibility date only supports manual or follow. Reject all redirects below.
  let r;
  try {
    r = await fetch('https://api.github.com'+path, {method,headers,redirect:'manual',body:data && JSON.stringify(data),signal:AbortSignal.timeout(18000)});
  } catch {
    throw new SiteError('CEREVIK could not reach GitHub. Please check the connection again.',502);
  }
  if (!r.ok) {
    if (r.status === 404 && path.endsWith('/installation')) throw new SiteError('Install the GitHub App on dangerous83/CEREVIK first.', 409);
    if ([409,422].includes(r.status) && method === 'PATCH') throw conflict();
    throw new SiteError('GitHub did not accept this request ('+r.status+'). Check the app installation and repository permissions.',502);
  }
  return raw ? r.text() : r.json();
}

// Read the public site at a single main commit. No admin session, prompt, or GitHub credentials are forwarded.
export async function publicSource() {
  const ref = await github(ROOT+'/git/ref/heads/main');
  const sha = ref?.object?.sha;
  if (!/^[0-9a-f]{40}$/.test(sha)) throw new SiteError('Cannot read the current main branch.',502);
  return {
    sha,
    read(file) {
      if (!/^(?:[a-z0-9-]+\/)*[a-z0-9-]+\.html$/.test(file)) throw new SiteError('Choose a public page.');
      return github(ROOT+'/contents/'+file+'?ref='+sha,null,'GET',undefined,true);
    }
  };
}

// A separate, one-use registration page keeps the admin's usual form-action policy intact.
export async function registration(db, session, now) {
  if (await appOf(db)) throw new SiteError('A GitHub App is already registered. Return to the agent.');
  const state = crypto.randomUUID();
  await setMeta(db,key(session),JSON.stringify({state,expires:now+600000}));
  const manifest = { name:'Cerevik Editor '+state.slice(0,6), url:HOME, public:false,
    redirect_url:HOME+'/admin', setup_url:HOME+'/admin?installed=1',
    // GitHub validates the webhook URL even when delivery is off. No events are consumed.
    hook_attributes:{url:HOME+'/api/github/webhook',active:false},
    default_permissions:{contents:'write'}, default_events:[] };
  return new Response('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Connect GitHub · CEREVIK</title>'+
    '<style>body{background:#010f0b;color:#effff9;font:17px/1.6 system-ui;margin:12vh auto;max-width:32rem;padding:24px}b,a{color:#99efd6}button{border:0;background:#51d9b8;color:#010f0b;padding:14px 22px;border-radius:30px;font:inherit;cursor:pointer}</style>'+
    '<b>CEREVIK · Alvin</b><h1>Connect GitHub</h1><p>Sign in to GitHub as <strong>dangerous83</strong> before continuing. Create the private app named <strong>'+manifest.name+'</strong>. GitHub will return you to CEREVIK automatically.</p>'+
    '<p>When GitHub asks where to install it, choose <strong>Only select repositories</strong> and select <strong>CEREVIK</strong> alone.</p>'+
    '<p>GitHub will grant access to read and write repository contents. The app key stays in your private server database. Only your approved drafts can be published through the panel.</p>'+
    '<form method="post" action="https://github.com/settings/apps/new?state='+state+'"><input type="hidden" name="manifest" value="'+JSON.stringify(manifest).replaceAll('"','&quot;')+'"><button>Continue to GitHub ↗</button></form><p><a href="/admin#agent">Cancel</a></p></html>',
    {headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'private, no-store','Referrer-Policy':'no-referrer',
      'Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; form-action https://github.com https://www.cerevik.com; base-uri 'none'; frame-ancestors 'none'"}});
}
export async function connectApp(db,session,now,{code,state}) {
  const expected = await meta(db,key(session)), flow = JSON.parse(expected || 'null');
  if (!flow || flow.state !== state || flow.expires <= now || typeof code !== 'string' || !/^[\w-]{8,200}$/.test(code) || await appOf(db))
    throw new SiteError('Start Connect GitHub again from Alvin’s panel.',403);
  const used = await db.prepare('DELETE FROM analytics_meta WHERE key=? AND value=?').bind(key(session),expected).run();
  if (used.meta.changes !== 1) throw new SiteError('This connection link has expired.',409);
  const app = await github('/app-manifests/'+code+'/conversions',null,'POST');
  if (app.owner?.login !== OWNER || app.owner?.id !== 42270277 || !app.id || !app.pem || !/^[a-z0-9-]+$/.test(app.slug) ||
      app.permissions?.contents !== 'write' || Object.keys(app.permissions).some(k=>!['contents','metadata'].includes(k)))
    throw new SiteError('Use dangerous83 and the private CEREVIK app settings.',403);
  const saved = {id:app.id,slug:app.slug,pem:app.pem};
  const result = await db.prepare('INSERT OR IGNORE INTO analytics_meta (key, value) VALUES (?, ?)').bind(APP,JSON.stringify(saved)).run();
  if (!result.meta.changes) throw new SiteError('Already connected. Refresh this panel.',409);
  return {install:install(saved)};
}

// GitHub issues PKCS#1 PEM. Web Crypto imports PKCS#8, so wrap the existing key with its algorithm identifier.
function pkcs8(pem) {
  const raw = Uint8Array.from(atob(pem.replace(/-----[\w ]+-----|\s/g,'')), c => c.charCodeAt(0));
  if (!pem.includes('BEGIN RSA PRIVATE KEY')) return raw;
  const len = n => [0x82,n>>8,n&255];
  const parts = [2,1,0,48,13,6,9,42,134,72,134,247,13,1,1,1,5,0,4,...len(raw.length),...raw];
  return Uint8Array.from([48,...len(parts.length),...parts]);
}
export async function jwt(app) {
  const now = Math.floor(Date.now()/1000);
  const key = await crypto.subtle.importKey('pkcs8',pkcs8(app.pem),{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['sign']);
  const data = encoded({alg:'RS256',typ:'JWT'})+'.'+encoded({iat:now-60,exp:now+480,iss:app.id});
  return data+'.'+b64(await crypto.subtle.sign('RSASSA-PKCS1-v1_5',key,bytes.encode(data)));
}
export async function repository(app, write=false) {
  const auth = await jwt(app), site = await github(ROOT+'/installation',auth);
  if (site.account?.login !== OWNER || site.app_id !== app.id || site.repository_selection !== 'selected')
    throw new SiteError('In the GitHub App installation, choose Only select repositories and select CEREVIK.',403);
  if (site.permissions && site.permissions.contents !== 'write')
    throw new SiteError('Allow Contents read and write for the CEREVIK GitHub App to publish.',403);
  const {token} = await github('/app/installations/'+site.id+'/access_tokens',auth,'POST',
    {repository_ids:[ID],permissions:{contents:write?'write':'read'}});
  if (!token) throw new SiteError('Check your GitHub installation.',502);
  const call = (path,...args) => github(ROOT+path,token,...args);
  const head = await call('/git/ref/heads/main'), sha = head.object.sha;
  return {
    sha,
    read: path => call('/contents/'+path+'?ref='+sha,'GET',undefined,true),
    async commit(files, base, stillOwner) {
      if (!write || sha !== base) throw conflict();
      const {tree:parent} = await call('/git/commits/'+sha);
      const tree = await call('/git/trees','POST',{base_tree:parent.sha,tree:Object.entries(files).map(([path,content])=>({path,mode:'100644',type:'blob',content}))});
      const next = await call('/git/commits','POST',{message:'Update reviewed CEREVIK page copy via Alvin’s agent',tree:tree.sha,parents:[sha]});
      if (!await stillOwner()) throw new SiteError('Sign in again before publishing.',401);
      await call('/git/refs/heads/main','PATCH',{sha:next.sha,force:false});
      return next.sha;
    }
  };
}
