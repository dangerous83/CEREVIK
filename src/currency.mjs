import { CURRENCIES, money, inCurrency } from './site.mjs';

/* Prices in dirham, dollar or peso (the owner's wish, 29 December 2026). The dirham is the price; the others are worked out from it with the
   rates in CURRENCIES (src/site.mjs). The page is written in dirham, assets/js/currency.js shows the currency the visitor picks. */
const codes = Object.keys(CURRENCIES);

/** An amount the switch can change: `less` is taken off after converting, so a saving always fits the two prices beside it. */
export const sum = (aed, { tag = 'span', num = 'span', cls = '', numAttrs = '', less = 0, label = '<i>AED</i>' } = {}) =>
  `<${tag}${cls ? ` class="${cls}"` : ''} data-sum="${aed}"${less ? ` data-less="${less}"` : ''}>${label} <${num} data-sum-n${numAttrs ? ` ${numAttrs}` : ''}>${money(aed - less)}</${num}></${tag}>`;

/** The small line under a price with the other two currencies. */
export const others = (aed, cls) => `<p class="${cls}" data-others="${aed}"><span>about</span> ${codes.filter(c => c !== 'AED').map(c => `<span class="cur-sum"><i>${c}</i> <span>${inCurrency(aed, c)}</span></span>`).join(' · ')}</p>`;

const rate = c => `value="${c}" data-rate="${CURRENCIES[c].rate}" data-step="${CURRENCIES[c].step}"`;
/** Three buttons. Without JavaScript they stay hidden, because they could not do anything. */
export const currencySwitch = () => `<fieldset class="cur" data-cur-switch><legend>Show prices in</legend>${codes.map(c => `<label><input type="radio" name="currency" ${rate(c)}${c === 'AED' ? ' checked' : ''}><span>${CURRENCIES[c].name}</span></label>`).join('')}</fieldset>`;
/** The same choice in a tight place: the currency beside the price opens a list. */
export const currencyPick = () => `<span class="cur-pick"><i>AED</i><svg viewBox="0 0 10 6" aria-hidden="true" focusable="false"><path d="M1 1l4 4 4-4"/></svg><select data-cur-pick aria-label="Show prices in">${codes.map(c => `<option value="${c}">${CURRENCIES[c].name}</option>`).join('')}</select></span>`;
