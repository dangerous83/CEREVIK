import { SITE } from '../site.mjs';
import { icon, esc, ph, sectionHead, btn } from '../helpers.mjs';
import { pageHero } from '../components.mjs';

const COUNT = 10;

/** The password form, used inside the home-page dialog and on the private page. */
export const vaultForm = (idSuffix = '') => `<form class="vault-form" data-vault-form novalidate autocomplete="off">
  <label class="vault-form__label" for="vault-pw${idSuffix}">Password</label>
  <div class="vault-form__row">
    <input class="input" id="vault-pw${idSuffix}" type="password" data-vault-input autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Enter password" aria-describedby="vault-err${idSuffix}">
    <button class="icon-btn vault-form__show" type="button" data-vault-show aria-pressed="false" aria-label="Show password">${icon('eye')}</button>
  </div>
  <p class="vault-form__error" id="vault-err${idSuffix}" data-vault-error role="alert"></p>
  <button class="btn btn--primary btn--lg" type="submit"><span class="btn__text">Unlock</span><span class="btn__ico">${icon('lock')}</span></button>
  <p class="vault-form__help">Private access. If you would like to watch, please <a href="mailto:${SITE.email}?subject=${encodeURIComponent('Realistic AI access')}">ask the admin</a> for the password.</p>
</form>`;

export const vaultDialog = () => `<dialog class="vault" data-vault-dialog aria-labelledby="vault-title">
  <div class="vault__box">
    <button class="icon-btn vault__close" type="button" data-vault-close aria-label="Close">${icon('close')}</button>
    <span class="vault__ico">${icon('lock')}</span>
    <p class="label"><span>Realistic AI</span></p>
    <h2 class="vault__title" id="vault-title">Private screening</h2>
    <p class="vault__lead">These trailers are shared with invited viewers only. Enter the password to continue.</p>
    ${vaultForm()}
  </div>
</dialog>`;

export const vaultPage = {
  path: 'realistic-ai.html',
  title: 'Realistic AI | Private Trailers',
  description: 'Private screening of CEREVIK Realistic AI trailers. Access is by password.',
  noindex: true,
  nav: '',
  bodyClass: 'page-vault',
  scripts: ['vault-data.js', 'vault.js'],
  body: r => `
${pageHero({
  r, artwork: 'cinema-screen', crumbs: [['', 'Realistic AI']], label: 'Private screening',
  title: 'Realistic AI.',
  lead: `Ten trailers made with realistic AI video. This page is private and opens with a password.`,
  actions: `<button class="btn btn--ghost btn--sm" type="button" data-vault-lock><span class="btn__text">Lock this page</span><span class="btn__ico">${icon('lock')}</span></button>`
})}

<section class="section section--flush-top" data-vault-page>
  <div class="container">
    <div class="vault-gate" data-vault-gate>
      <span class="vault__ico">${icon('lock')}</span>
      <h2 class="vault__title">Enter the password</h2>
      <p class="vault__lead">The trailers on this page are for invited viewers only.</p>
      ${vaultForm('-page')}
    </div>

    <div data-vault-grid hidden>
      ${sectionHead({ label: 'Trailers', title: 'Ten trailers. One realistic look.', lead: 'Choose a trailer to watch it here.' })}
      <div class="vault-grid" data-stagger>
        ${Array.from({ length: COUNT }, (_, i) => {
          const n = String(i + 1).padStart(2, '0');
          return `<button class="vault-card" type="button" data-vault-card="${i}" data-cursor="Play" data-reveal>
          ${ph({ label: `Trailer ${n} poster`, ratio: '16x9', kind: 'video', size: '1920 × 1080', play: true })}
          <span class="vault-card__meta"><span class="vault-card__num">${n}</span><span class="vault-card__title">Trailer ${n}</span></span>
        </button>`;
        }).join('\n        ')}
      </div>
    </div>
  </div>

  <dialog class="reel vault-player" data-vault-player aria-label="Trailer player">
    <div class="reel__inner">
      <button class="icon-btn reel__close" type="button" data-vault-player-close aria-label="Close player">${icon('close')}</button>
      <div class="vault-player__frame"><iframe data-vault-frame title="Trailer" src="about:blank" allow="autoplay; fullscreen" referrerpolicy="no-referrer"></iframe></div>
      <div class="vault-player__bar"><span data-vault-title></span><a class="link-arrow" data-vault-drive href="#" target="_blank" rel="noopener noreferrer">Open in Google Drive ${icon('arrowUpRight')}</a></div>
    </div>
  </dialog>
</section>
`
};
