import { icon, esc, label } from '../helpers.mjs';
import { ctaBand } from '../components.mjs';
import { SITE } from '../site.mjs';
import { articles, dayWords, TOPICS } from '../blog.mjs';
import { guides } from './guides.mjs';
import { buyerGuides } from './buyer-guides.mjs';

/* The Blog: every article (src/blog) and every guide, the newest first. New ones appear here by themselves.
   Below them stand the posts of Instagram: assets/js/blog.js asks our server for them (server/blog-feed.mjs). */
const film = p => (p.guide.interest || 'ai-video') === 'ai-video'; // Of one day, AI film comes first.
export const POSTS = [...articles, ...guides, ...buyerGuides].map((p, i) => [p, i]).sort(([a, i], [b, j]) => b.guide.published.localeCompare(a.guide.published) || film(b) - film(a) || i - j).map(([p]) => p);
const topicOf = p => TOPICS[p.guide.interest || 'ai-video'];

const card = (p, r, first) => `<li class="post-card${first ? ' post-card--first' : ''}"><a href="${r}${p.path}">
        <span class="post-card__pic"><img src="${r}${p.card}" alt="${esc(p.cardAlt || '')}" width="1280" height="720"${first ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"></span>
        <span class="post-card__text"><span class="post-card__meta"><span>${topicOf(p)}</span> · <time datetime="${p.guide.published}">${dayWords(p.guide.published)}</time></span>
          <strong>${esc(p.guide.headline)}</strong>
          <span class="post-card__lead">${esc(p.guide.lead)}</span>
          <span class="link-arrow"><span>Read the article</span> ${icon('arrowRight')}</span></span>
      </a></li>`;

/* The posts come after the page has loaded. Until then, and when there is no answer, the way to Instagram stands here alone. */
const instagram = () => `<section class="blog-part" aria-labelledby="instagram" data-insta><div class="container">
  <div class="insta-head"><h2 class="h2" id="instagram">Latest from our Instagram</h2><a class="link-arrow" href="${SITE.social.instagram}" target="_blank" rel="noopener noreferrer">Follow cerevik.art ${icon('arrowUpRight')}</a></div>
  <ul class="insta-grid" data-insta-list hidden></ul>
  <template data-insta-card><li><button type="button" class="insta-card" aria-haspopup="dialog"><img alt="" loading="lazy" decoding="async" width="1080" height="1350"><span class="insta-card__play" hidden>${icon('play')}<span>Play</span></span><span class="insta-card__text"><time></time><b dir="auto"></b></span></button></li></template>
  <dialog class="insta-box" data-insta-box aria-label="Post from Instagram"><button type="button" class="insta-box__close" data-insta-close aria-label="Close">${icon('close')}</button>
    <div class="insta-box__media" data-insta-media></div>
    <div class="insta-box__text"><time></time><p dir="auto"></p><a class="link-arrow" target="_blank" rel="noopener noreferrer"><span>View on Instagram</span> ${icon('arrowUpRight')}</a></div>
  </dialog>
</div></section>`;

export const blog = {
  path: 'blog.html', title: 'Blog', crumb: 'Blog', nav: 'about', bodyClass: 'page-guide page-blog', blogPosts: POSTS,
  description: 'Practical articles from CEREVIK about AI video, advertising, websites and digital platforms, with our latest posts from Instagram.',
  styles: ['film-cards.css', 'films.css', 'blog.css'], scripts: ['blog.js'], card: 'assets/img/editorial/storyboard.webp',
  body: r => list(r, POSTS), bodyAr: r => list(r, POSTS.filter(p => !p.englishOnly)) // The Arabic page names only what can be read in Arabic.
};

const list = (r, posts) => `
<header class="guide__head is-dark"><div class="container">
  <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="${r}index.html">Home</a></li><li><a href="${r}about.html">About</a></li><li><span aria-current="page">Blog</span></li></ol></nav>
  ${label('Blog')}
  <h1 class="display guide__title">Ideas on AI film, advertising and design.</h1>
  <p class="page-hero__lead">Practical advice from our studio for people who plan a film, a campaign, a website or a platform.</p>
</div></header>

<section class="blog-part" aria-labelledby="articles"><div class="container">
  <h2 class="h2" id="articles">Latest articles</h2>
  <ul class="post-grid">
      ${posts.map((p, i) => card(p, r, i === 0)).join('\n      ')}
  </ul>
</div></section>
${instagram()}
${ctaBand(r)}
`;
