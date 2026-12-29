import { icon, esc } from '../helpers.mjs';
import { LIVE_PLATFORMS } from '../site.mjs';

export const PLATFORM_TYPES = [
  { id: 'dashboard', name: 'Business dashboard', word: 'your operations', brand: 'Your business', icon: 'chart', title: 'Operations at a glance', features: ['Live reporting', 'Workflow tracking', 'Team access'], gives: ['Custom dashboards and reports', 'Role-based access', 'Workflow automation'] },
  { id: 'portal', name: 'Client portal', word: 'your clients', brand: 'Your portal', icon: 'users', title: 'A space for your clients', features: ['Project updates', 'Shared files', 'Approvals'], gives: ['Private client accounts', 'Content and file management', 'Notifications and approvals'] },
  { id: 'ai-app', name: 'AI-powered app', word: 'your next idea', brand: 'Your application', icon: 'sparkles', title: 'Intelligent tools in one place', features: ['AI assistant', 'Custom tools', 'Connected data'], gives: ['AI-powered features', 'Custom workflows', 'Integrations scoped to your needs'] }
];

export const PLATFORM_PLANS = PLATFORM_TYPES.map(p => ({ name: p.name, gives: p.gives }));

const mini = p => `<div class="lp-preview lp-preview--${p.id}"><span class="lp-preview__badge">${icon(p.icon)}</span><strong>${esc(p.title)}</strong><div class="lp-preview__bits">${p.features.map((f,i)=>`<span>${icon(['chart','layers','check'][i])}${esc(f)}</span>`).join('')}</div></div>`;
export const platformCard = (_,i) => mini(PLATFORM_TYPES[i]);

export const platformStage = () => `<div class="lp-stage" aria-hidden="true">${PLATFORM_TYPES.map((p,i)=>`<div class="lp-scene${i?'':' is-on'}" data-ld-scene>
<div class="lp-window"><div class="lp-window__bar"><i></i><i></i><i></i><span>Platform preview</span></div>
<div class="lp-window__in"><aside><div class="lp-brand"><span>${icon(p.icon)}</span><b data-ld-brand data-no-translate dir="auto">${esc(p.brand)}</b></div><span class="lp-active">${icon('grid')}<span>Overview</span></span>${p.features.map((f,j)=>`<span>${icon(['chart','layers','check'][j])}<span>${esc(f)}</span></span>`).join('')}</aside>
<div class="lp-board"><small>Workspace</small><strong>${esc(p.title)}</strong><div class="lp-metrics">${p.features.map((f,j)=>`<div><span>${icon(['chart','layers','check'][j])}</span><b>${esc(f)}</b><i></i></div>`).join('')}</div><div class="lp-chart"><div class="lp-graph">${[36,62,49,76,66,89,78,97].map((v,j)=>`<i style="--h:${(v+j*i)%100}%"></i>`).join('')}</div><div class="lp-lines"><i></i><i></i><i></i></div></div></div></div></div>
<div class="lp-phone"><span></span><b data-ld-brand data-no-translate dir="auto">${esc(p.brand)}</b>${p.features.map((f,j)=>`<div>${icon(['chart','layers','check'][j])}<span>${esc(f)}</span></div>`).join('')}<i></i></div></div>`).join('')}</div>`;

export const platformProof = () => `<section class="ld-proof lp-proof" aria-labelledby="ld-proof-title"><div class="ld-wrap">
<header class="ld-head" data-reveal><h2 id="ld-proof-title">Platforms we built.</h2><p>Explore working CEREVIK platforms, from idea to launch.</p></header>
<div class="lp-proof__grid">${LIVE_PLATFORMS.filter(p => ['CodeFarm','UIForge','BuildFlow','ForgeSuite','Pixela','Alvin~AI'].includes(p.name)).map(p=>`<a href="${esc(p.url)}" target="_blank" rel="noopener noreferrer" class="lp-proof__card"><span>${icon(p.icon)}</span><h3>${esc(p.name)}</h3><p>${esc(p.tagline)}</p><i>${icon('arrowUpRight')}</i></a>`).join('')}</div></div></section>`;
