import { icon } from '../helpers.mjs';
import { asset } from '../assets.mjs';

/* The AI agent of the panel (server/agent.mjs, assets/js/admin-agent.js). There is one of it: on its own page (/admin#agent) it sits in the
   middle, on every other page it waits behind the green button at the corner. Nothing here shows its answer as text, because it speaks.
   The button is for everybody in the team, the page for Alvin and whoever he gives it to (server/rights.mjs). `data-boss` marks what only he
   sees on the page, `data-mate` what only the others see. */
const line = d => `<svg class="ico" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
export const MICROPHONE = line('M12 3.8a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0v-5a3 3 0 0 0-3-3zM5.8 11.4a6.2 6.2 0 0 0 12.4 0M12 17.6v3');
const STOP = line('M7.5 7.5h9v9h-9z').replace('<path ', '<path fill="currentColor" '), AGAIN = line('M5.2 13a7 7 0 1 0 1.9-6L5 9.1M5 4.8v4.3h4.3'), SOUND = line('M4.5 10v4h3l4 3.4V6.6L7.5 10zM15 9.2a4 4 0 0 1 0 5.6M17.6 6.8a7.4 7.4 0 0 1 0 10.4');
/* Its sign is sound, not the logo (the owner's wish, 28 December 2026): bars that move with the voice. */
const BARS = `<svg viewBox="0 0 34 34" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" aria-hidden="true" focusable="false">${[7, 16, 25, 13, 7].map((h, i) => `<path style="--n:${i}" d="M${5 + i * 6} ${17 - h / 2}v${h}"/>`).join('')}</svg>`;

/* What it can do in each state. The first one of a state is also what a tap on the sound bars does. */
const KEYS = [['ask', MICROPHONE, 'Ask me', 1], ['done', icon('check'), 'I am done', 1], ['next', MICROPHONE, 'Ask something else', 1], ['again', MICROPHONE, 'Ask again', 1], ['hear', SOUND, 'Hear the answer', 1], ['repeat', AGAIN, 'Hear it again'], ['stop', STOP, 'Stop'], ['cancel', '', 'Cancel']];
const TRY = ['Give me a briefing for today.', 'Who has not paid us yet?', 'How is the website doing this week?', 'Give me an idea for a post.'];

const talker = `<div class="ag" data-agent data-state="idle" data-ear="${asset('js/agent-mic.js')}">
        <button type="button" class="ag-face" data-agent-face aria-label="Ask me"><canvas data-agent-wave aria-hidden="true"></canvas></button>
        <p class="ag-say" dir="auto" role="status" aria-live="polite" data-agent-say>Tap and ask me anything.</p>
        <div class="ag-more">
          <p class="ag-asked" dir="auto" data-agent-asked hidden></p>
          <p class="ag-words" dir="auto" data-agent-words hidden></p>
          <a class="ops-button ag-goto" data-agent-goto hidden></a>
          <p class="ag-note" data-agent-note hidden></p>
          <ul class="ag-try" aria-label="For example">${TRY.map(text => `<li><button type="button" data-agent-try>${text}</button></li>`).join('')}</ul>
        </div>
        <div class="ag-keys">${KEYS.map(([id, sign, text, main]) => `<button type="button" class="ops-button${main ? ' ops-button--main' : ''}" data-agent-do="${id}"${id === 'ask' ? '' : ' hidden'}>${sign}<span>${text}</span></button>`).join('')}</div>
        <form class="ag-type" data-agent-form><label class="sr-only" for="ag-question">Type your question</label><input id="ag-question" name="question" maxlength="1000" autocomplete="off" enterkeyhint="send" placeholder="Or type your question" dir="auto"><button type="submit" aria-label="Ask">${icon('arrowRight')}</button></form>
      </div>`;

/** The green button at the corner, and the card it opens. */
export const agentDock = `<button type="button" class="ag-open" data-agent-open hidden aria-haspopup="dialog" aria-expanded="false" aria-controls="ag-dock" aria-label="Ask the AI agent">${BARS}<span>Ask the agent</span></button>
    <aside class="ag-dock" id="ag-dock" data-agent-dock role="dialog" aria-label="AI agent" tabindex="-1" hidden>
      <header><h2>AI agent</h2><a href="#agent" data-for="agent">Website & voice</a><button type="button" class="ops-icon ops-icon--sm" data-agent-close aria-label="Close the agent">${icon('close')}</button></header>
      <div data-agent-dock-seat>${talker}</div>
    </aside>`;

const KEY_PAGE = 'https://elevenlabs.io/app/developers/api-keys';
/** The voice the owner chose on 28 December 2026 (Lily). It stands in the box already, so only the key is missing. */
const FIRST_VOICE = 'pFZP5JQG7iQjIQuC4Bku';
/** Its own page: the agent in the middle, and beside it its voice and what it knows. `sign` holds the icons of the menu. */
export const agentPage = sign => `<div class="ag-page">
      <div class="ag-work">
        <div class="ag-tabs" role="group" aria-label="Agent mode">
          <button type="button" data-mode="talk" aria-pressed="true">Ask the agent</button>
          <button type="button" data-mode="edit" aria-pressed="false">Edit website</button>
        </div>
        <section class="ag-seat" aria-label="Talk to the agent">
          <div class="ag-target" data-target hidden>
            <label>Page<select data-site-page></select></label>
            <label>Language<select data-site-lang><option value="both">English + Arabic</option><option value="en">English</option><option value="ar">العربية</option></select></label>
          </div>
          <div data-agent-seat></div>
        </section>
        <section class="ag-card ag-review" data-review hidden tabindex="-1" aria-labelledby="ag-review-title">
          <div class="ag-status"><small>Draft · only you can see this</small><span data-count></span></div>
          <h2 id="ag-review-title"></h2>
          <div data-changes></div>
          <p data-review-tip></p>
          <div class="ag-actions"><button class="ops-button ops-button--main" data-approve data-boss type="button">Review &amp; publish</button>
          <button class="ops-button ops-button--main" data-copy-draft data-mate type="button">Copy it for Alvin</button>
          <button class="ops-button" data-revise type="button">Revise</button>
          <button class="ops-link" data-discard type="button">Discard</button></div>
          <dialog class="dk-sure ag-box" data-approval aria-labelledby="ag-confirm">
            <h2 id="ag-confirm">Publish these changes?</h2><p data-summary></p>
            <p>This updates CEREVIK and starts a website deployment.</p>
            <div class="ag-actions"><button class="ops-button ops-button--main" data-publish type="button">Publish now</button><button class="ops-button" data-back type="button">Go back</button></div>
          </dialog>
        </section>
        <p role="status" class="ag-result" data-site-result aria-live="polite"></p>
      </div>
      <div class="ag-side">
        <section class="ag-card ag-source">
          <div class="ag-status"><small>Titles, descriptions, introductions</small><span data-engine></span></div>
          <h2>Website editor</h2>
          <p class="ag-lead">Choose a page and ask for a new search title, description or introduction. Review each language before publishing.<span data-mate> Alvin publishes. Copy your draft and send it to him in Team chat.</span></p>
          <button type="button" class="ops-link" data-example>Try a Dubai AI video brief ↗</button>
          <div class="ag-repo" data-boss>
            <b data-repo-name>Website publishing</b><p data-repo-status>Checking connection…</p>
            <form method="post" data-connect hidden><button class="ops-button" type="submit">Connect repository</button></form>
            <a data-install class="ops-link" hidden>Install on CEREVIK ↗</a>
            <button type="button" class="ops-link" data-check hidden>Check connection</button>
          </div>
          <details class="ag-log" data-model-box data-boss hidden>
            <summary>Website AI settings</summary>
            <p>Cloudflare AI is included in the current setup. To use GPT-6.3 Astra on High for website drafts, connect an OpenAI project key. API usage is billed separately. Only the request and selected public copy go to OpenAI.</p>
            <form data-model-form autocomplete="off">
              <label for="ag-project">OpenAI API key</label>
              <input id="ag-project" type="password" maxlength="510" spellcheck="false" autocomplete="off" required>
              <p>The key stays in your private server database.</p>
              <button type="submit" class="ops-button">Connect Astra</button>
            </form>
            <button type="button" class="ops-link" data-model-remove hidden>Remove key and use Cloudflare AI</button>
            <p role="status" data-model-status></p>
          </details>
          <details class="ag-log"><summary>Publishing history</summary><div data-history></div></details>
        </section>
        <section class="ag-card" aria-labelledby="ag-voice" data-boss data-agent-voice data-voice="checking">
          <h2 id="ag-voice">Its voice</h2>
          <p class="ag-lead" data-agent-voice-lead>Checking the voice</p>
          <button type="button" class="ops-button ops-button--main ag-set" data-agent-set aria-haspopup="dialog" hidden>Connect my voice</button>
          <dialog class="dk-sure ag-box" data-agent-box aria-labelledby="ag-box-title">
            <form class="ag-connect" data-agent-key novalidate>
              <h2 id="ag-box-title">Your ElevenLabs voice</h2>
              <label for="ag-key">ElevenLabs key</label><input id="ag-key" name="key" type="password" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="200" placeholder="Paste your key here">
              <label for="ag-voice-id">Voice ID</label><input id="ag-voice-id" name="voice" type="text" value="${FIRST_VOICE}" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="80" placeholder="Paste a voice ID here">
              <p class="ops-notify__say" role="status" aria-live="polite" data-agent-box-say></p>
              <div class="ag-box__go"><button type="submit" class="ops-button ops-button--main">Save and hear it</button><button type="button" class="ops-button" data-agent-box-close>Close</button></div>
              <details><summary>I have no key yet</summary>
                <ol>
                  <li>Open ElevenLabs and sign in. <a class="ops-button" href="${KEY_PAGE}" target="_blank" rel="noopener noreferrer">Get my key${icon('arrowUpRight')}</a></li>
                  <li>If you do not see your keys there, press <b>MCP and API</b> in the menu on the left, then <b>API Keys</b>.</li>
                  <li>Press <b>Create Key</b>. Choose <b>Text to Speech: Access</b> and <b>Voices: Read</b>, then press <b>Create Key</b> again.</li>
                  <li>Copy the key at once, because ElevenLabs shows it only once.</li>
                </ol>
              </details>
            </form>
          </dialog>
          <div class="ag-voices" data-agent-voices hidden><h3>Press a voice to hear it. The last one you press stays.</h3><ul data-agent-voice-list></ul><button type="button" class="ops-link" data-agent-more hidden></button></div>
          <p class="ops-notify__say" role="status" aria-live="polite" data-agent-voice-say></p>
          <div class="ag-left" data-agent-credits hidden></div>
          <button type="button" class="ops-link ag-off" data-agent-off hidden>Disconnect ElevenLabs</button>
        </section>
        <section class="ag-card ag-knows" aria-labelledby="ag-knows"><h2 id="ag-knows">What it knows</h2>
          <ul>${[['tasks', 'Tasks and sales reports', 'Who does what, what is late, who has not paid.'], ['mail', 'Your messages', 'Who wrote through the website, and what they want.'], ['chart', 'Visitors, posts, ads and trends', 'What works, and what needs you.'], ['book', 'Services, prices and the handbook', 'Everything a seller should know about CEREVIK.']].map(([mark, title, text]) => `<li>${sign[mark]}<span><b>${title}</b>${text}</span></li>`).join('')}</ul>
          <p>Conversations are read-only. Switch to Edit website to prepare a draft for your approval.</p>
          <p data-agent-left></p>
        </section>
      </div>
    </div>`;
