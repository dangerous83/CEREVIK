import { icon, esc, label } from '../helpers.mjs';
import { ctaBand } from '../components.mjs';
import { SITE } from '../site.mjs';
import { articles, dayWords, TOPICS } from '../blog.mjs';
import { guides } from './guides.mjs';
import { buyerGuides } from './buyer-guides.mjs';

/* The Blog: every article (src/blog) and every guide, the newest first. New ones appear here by themselves.
   Below them stand the posts of Instagram: assets/js/blog.js asks our server for them (server/blog-feed.mjs). */
export const POSTS = [...articles, ...guides, ...buyerGuides].map((p, i) => [p, i]).sort(([a, i], [b, j]) => b.guide.published.localeCompare(a.guide.published) || i - j).map(([p]) => p);
const topicOf = p => TOPICS[p.guide.interest || 'ai-video'];

const card = (p, r, first) => `<li class="post-card${first ? ' post-card--first' : ''}"><a href="${r}${p.path}">
        <span class="post-card__pic"><img src="${r}${p.card}" alt="" width="1280" height="720"${first ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"></span>
        <span class="post-card__text"><span class="post-card__meta"><span>${topicOf(p)}</span> · <time datetime="${p.guide.published}">${dayWords(p.guide.published)}</time></span>
          <strong>${esc(p.guide.headline)}</strong>
          <span class="post-card__lead">${esc(p.guide.lead)}</span>
          <span class="link-arrow"><span>Read the article</span> ${icon('arrowRight')}</span></span>
      </a></li>`;

export const blog = {
  path: 'blog.html', title: 'Blog', crumb: 'Blog', nav: 'about', bodyClass: 'page-guide page-blog', blogPosts: POSTS,
  description: 'Practical articles from CEREVIK about AI video, advertising, websites and digital platforms, with our latest posts from Instagram.',
  styles: ['film-cards.css', 'films.css', 'blog.css'], card: 'assets/img/editorial/storyboard.webp',
  body: r => `
<header class="guide__head is-dark"><div class="container">
  <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="${r}index.html">Home</a></li><li><a href="${r}about.html">About</a></li><li><span aria-current="page">Blog</span></li></ol></nav>
  ${label('Blog')}
  <h1 class="display guide__title">Ideas on AI film, advertising and design.</h1>
  <p class="page-hero__lead">Practical advice from our studio for people who plan a film, a campaign, a website or a platform.</p>
</div></header>

<section class="blog-part" aria-labelledby="articles"><div class="container">
  <h2 class="h2" id="articles">Latest articles</h2>
  <ul class="post-grid">
      ${POSTS.map((p, i) => card(p, r, i === 0)).join('\n      ')}
  </ul>
</div></section>
${ctaBand(r)}
`
};
