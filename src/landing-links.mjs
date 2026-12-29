import { icon } from './helpers.mjs';

/* The way from the website to the landing pages (src/pages/landing.mjs, src/pages/campaigns): one small row at the end of the service page
   that fits. Google gives little value to a page without a link. The menu, the home page, the foot and the search do not name them. */
export const LANDING_NAMES = {
  'ai-video-film': 'AI video packages and prices', 'ai-real-estate-video': 'AI real estate video', 'luxury-ai-commercials': 'Luxury AI commercials', 'corporate-ai-films': 'Corporate AI films', 'ai-product-advertising': 'AI product advertising',
  'motion-design-video': 'Motion graphics video', 'food-photography': 'Restaurant food photography', 'logo-design': 'Logo design for your business', 'website-design': 'Website packages and prices', 'platform-development': 'Custom digital platforms',
  'interactive-screen-design': 'Interactive kiosk design', 'white-label-creative-services': 'White label services for agencies', 'business-partnership': 'Business partnership'
};
export const LANDINGS_OF = {
  'ai-video': ['ai-video-film', 'ai-real-estate-video', 'corporate-ai-films', 'luxury-ai-commercials'],
  'ai-brand-films': ['corporate-ai-films', 'luxury-ai-commercials'],
  'ai-commercials': ['ai-video-film', 'luxury-ai-commercials', 'ai-product-advertising'],
  'ai-video-dubai': ['ai-real-estate-video', 'corporate-ai-films', 'ai-video-film'],
  'brand-identity': ['logo-design', 'website-design'],
  'web-ui-ux-design': ['website-design', 'platform-development', 'interactive-screen-design'],
  'white-label': ['white-label-creative-services', 'business-partnership'],
  'motion-design': ['motion-design-video', 'interactive-screen-design'],
  '3d-animation': ['ai-real-estate-video', 'ai-product-advertising'],
  photography: ['food-photography', 'ai-product-advertising']
};
export const landingLinks = (slug, r) => !LANDINGS_OF[slug] ? '' : `<section class="section section--tight"><div class="container"><h2 class="h3">Need something specific?</h2><p class="fp-links">${LANDINGS_OF[slug].map(x => `<a class="link-arrow" href="${r}${x}.html">${LANDING_NAMES[x]} ${icon('arrowRight')}</a>`).join('')}</p></div></section>`;
