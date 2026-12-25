import { esc, icon, label, plain, btn } from '../helpers.mjs';
import { crumbs } from '../craft.mjs';

/* AI Creative Lab: the words AI LAB made of light, and a visitor's own idea that becomes a film of four shots.
   Light: assets/js/lab-light.js. The room around it: assets/js/creative-lab.js. The words of a film: server/lab.mjs. */
export const LAB = { styles: ['craft.css', 'creative-lab.css'], scripts: ['kit.js', 'lab-light.js', 'creative-lab.js'], card: 'assets/img/editorial/image-generation.webp' };

// The films behind these buttons are written in assets/js/creative-lab.js. They are examples and say so.
const PREPARED = [['coffee', 'Coffee at five in the morning'], ['villa', 'A villa that waits for the sun'], ['car', 'A silent car in the desert'], ['rain', 'A perfume made of rain']];

export const hero = (p, r) => `<section class="craft is-dark cl" data-cl aria-labelledby="craft-title">
  <div class="craft__scene cl-scene" data-cl-scene><canvas data-cl-canvas role="img" aria-label="The words AI LAB, made of thousands of points of light"></canvas><p class="cl-word" data-cl-word aria-hidden="true">AI LAB</p></div>
  <div class="container cl__front" data-cl-front>
    <div class="craft__copy">
      ${crumbs(r, [[`${r}platforms.html`, 'Digital Platform'], ['', p.title]])}
      ${label(`${p.title} · ${p.kicker}`)}
      <h1 class="display display--page" id="craft-title">${plain(p.h1)}</h1>
      <p class="page-hero__lead">${esc(p.intro)}</p>
      <div class="page-hero__actions">${btn({ href: `${r}contact.html?interest=platform-${p.slug}`, text: 'Request access', variant: 'ghost' })}<span class="badge badge--lg">${esc(p.status)}</span></div>
    </div>
    <form class="k-desk cl-desk" data-cl-form action="${r}contact.html">
      <p class="cl-play" data-cl-play>${icon('sparkles')}<span class="cl-mouse">Move through the letters, turn them, press for a wave.</span><span class="cl-touch">Touch the letters. They feel your finger.</span></p>
      <label class="cl-ask" for="cl-idea">Give the lab an idea. Watch it become a film.</label>
      <div class="cl-row"><input id="cl-idea" type="text" maxlength="160" placeholder="A bakery that wakes up before the city" autocomplete="off" enterkeyhint="go" data-cl-idea aria-describedby="cl-note"><button class="k-act k-act--main" type="submit" data-cl-go>${icon('play')}<span>Direct my film</span></button></div>
      <p class="cl-say" role="status" data-cl-say></p>
      <div class="cl-ready"><span id="cl-ready">Or play one we prepared</span><div role="group" aria-labelledby="cl-ready">${PREPARED.map(([k, t]) => `<button type="button" data-cl-example="${k}">${esc(t)}</button>`).join('')}</div></div>
      <p class="cl-note" id="cl-note">Your idea goes to an AI model on Cloudflare, which writes the film. We do not save it. Please leave out names and private details.</p>
    </form>
  </div>
  <div class="cl-film" data-cl-film hidden>
    <div class="cl-top"><p class="cl-tag" data-cl-tag></p><div class="cl-bars" aria-hidden="true">${'<i></i>'.repeat(4)}</div><button type="button" class="k-act cl-skip" data-cl-skip>${icon('arrowRight')}<span>Skip to the desk</span></button></div>
    <p class="cl-caption" data-cl-caption aria-live="polite"></p>
  </div>
  <div class="container cl-direct" data-cl-direct hidden>
    <div class="k-desk cl-panel" role="group" aria-labelledby="cl-title">
      <div class="cl-panel__film"><p class="cl-tag" data-cl-tag></p><h2 id="cl-title" tabindex="-1" dir="auto" data-cl-title></h2><p dir="auto" data-cl-text aria-live="polite"></p></div>
      <div class="cl-panel__shots" role="group" aria-label="Shots" data-cl-tabs>${[1, 2, 3, 4].map(i => `<button type="button" data-cl-tab="${i - 1}" aria-pressed="false" aria-label="Shot ${i}"><canvas width="320" height="180" aria-hidden="true"></canvas><span aria-hidden="true">${i}</span></button>`).join('')}</div>
      <div class="cl-panel__set" data-cl-set role="group" aria-label="Direct this shot yourself"></div>
      <div class="cl-panel__acts"><button type="button" class="k-act k-act--main" data-cl-replay>${icon('play')}<span>Play the film</span></button><button type="button" class="k-act" data-cl-again hidden>${icon('sparkles')}<span>Another take</span></button><button type="button" class="k-act" data-cl-new>${icon('plus')}<span>New idea</span></button><a class="k-act" href="#storyboard">${icon('arrowDown')}<span>See the storyboard</span></a></div>
    </div>
  </div>
  <noscript><p class="container cl-off">The lab needs JavaScript. You can send us your idea through the Contact page.</p></noscript>
</section>`;

export const board = (p, r) => `<section class="section cb" id="storyboard" data-cb hidden aria-labelledby="cb-title">
  <div class="container">
    <header class="cb-head">
      <div>${label('Your storyboard')}<h2 class="h2" id="cb-title" dir="auto" data-cb-title></h2><p class="lead" dir="auto" data-cb-line></p></div>
      <dl class="cb-facts"><div><dt>Mood</dt><dd dir="auto" data-cb-mood></dd></div><div><dt>Sound</dt><dd dir="auto" data-cb-sound></dd></div><div><dt>Colours</dt><dd class="cb-look" data-cb-look></dd></div></dl>
    </header>
    <ol class="cb-shots" data-cb-shots></ol>
    <div class="cb-foot">
      <p class="cb-honest"><span class="cl-tag" data-cl-tag></span><span data-cb-how>The AI writes the words and chooses the pieces. Your browser draws the light. The finished film is directed and made by our team.</span></p>
      <div class="cb-acts"><a class="btn btn--primary" href="${r}contact.html?interest=platform-${p.slug}" data-cb-start><span class="btn__text">Make this film with us</span><span class="btn__ico">${icon('arrowRight')}</span></a><button type="button" class="btn btn--ghost" data-cb-keep><span class="btn__text">Keep the storyboard</span><span class="btn__ico">${icon('image')}</span></button><a class="link-arrow" href="${r}services/ai-video.html">See films we finished ${icon('arrowRight')}</a></div>
    </div>
  </div>
</section>`;
