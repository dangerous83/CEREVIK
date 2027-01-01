// Create a loopback-only compiled preview outside the Pages site. Requires esbuild, Node 24.
import { build } from 'esbuild';
import { existsSync, readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve,sep,join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';

const root=fileURLToPath(new URL('..',import.meta.url));
const out=resolve(process.argv[2]||'..','Cerevik-Cyber-Preview');
if(out.startsWith(root)||out===resolve(root)||existsSync(out))throw Error('Choose a new output folder outside this repository.');
process.chdir(root);
const html=readFileSync('admin.html','utf8');
const files=new Set(['admin.html','server/cyber/0001.sql','assets/brand/cerevik-logo-horizontal-dark.webp']);
for(const m of html.matchAll(/assets\/(?:css|js|brand|fonts)\/[\w.-]+\.(?:css|js|webp|woff2)/g))files.add(m[0]);
for(const file of files)if(file.endsWith('.css')){
  for(const m of readFileSync(file,'utf8').matchAll(/fonts\/[\w.-]+\.woff2/g))files.add('assets/'+m[0]);
}
const packed=Object.fromEntries([...files].map(file=>[file,gzipSync(readFileSync(file)).toString('base64')]));
const {outputFiles:[artifact]}=await build({
 entryPoints:['tools/preview-cyber.mjs'],format:'esm',platform:'node',target:'node24',legalComments:'inline',
 minify:true,bundle:true,write:false,plugins:[{name:'local',setup(b){
   // Exclude all deployment-specific identity material and private-film data.
   b.onLoad({filter:/-seal\.mjs$/},()=>({contents:'export const SEAL={iv:"demo"};'}));
   b.onLoad({filter:/private-film-data\.mjs$/},()=>({contents:'export const PRIVATE_FILMS=[];'}));
   b.onLoad({filter:/preview-cyber\.mjs$/},args=>({contents:readFileSync(args.path,'utf8')
     .replace('const asset=file=>readFileSync(join(root,file));',
       "import {gunzipSync} from 'node:zlib'; const bundle="+JSON.stringify(packed)+";const asset=file=>gunzipSync(Buffer.from(bundle[file],'base64'));")}));
 }}]
});
mkdirSync(out,{recursive:true});
writeFileSync(join(out,'preview.mjs'),artifact.contents);
writeFileSync(join(out,'Start-Cerevik.cmd'),[
 '@echo off','cd /d "%~dp0"','echo CEREVIK Cyber Intelligence - Local preview, fictional data only',
 'where node >nul 2>nul','if errorlevel 1 (','  echo Please install Node.js 24 from https://nodejs.org and try again.','  pause','  exit /b 1',')',
 'node preview.mjs','pause',''].join('\r\n'));
writeFileSync(join(out,'Readme.txt'),[
 'CEREVIK Cyber Intelligence | Local preview','',
 'Install Node.js 24 and extract the ZIP. On Windows double-click Start-Cerevik.cmd.',
 'On macOS or Linux open Terminal in this folder and run node preview.mjs.',
 'Open the private 127.0.0.1 link printed in the terminal. Keep the window open.',
 'The owner session is simulated. Demo data starts with two fictional clients.',
 'Use only fictional records. Real mode is empty of live credentials and disconnected.',
 'Other admin pages are outside this preview. No Cloudflare access or email is configured.',
 'Press Ctrl+C to stop. Start again for a new one-time link.',
 'Local changes stay in .cerevik-cyber-preview.sqlite in your user home folder.',
 'To reset only this demo, stop the preview and remove that local file.',''
].join('\r\n'));
for(const name of readdirSync('assets/fonts').filter(s=>s.endsWith('OFL.txt')))writeFileSync(join(out,name),readFileSync(join('assets/fonts',name)));
console.log('Built',out+sep+'preview.mjs');
