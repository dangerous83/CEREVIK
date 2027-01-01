import * as brandIdentity from './brand-identity.mjs';
import { shelf } from './shelf.mjs';
import * as graphicDesign from './graphic-design.mjs';
import * as whiteLabel from './white-label.mjs';
import { whiteLabelGallery } from '../white-label.mjs';
import * as motionDesign from './motion-design.mjs';
import * as animation2d from './animation-2d.mjs';
import * as animation3d from './animation-3d.mjs';
import * as socialMedia from './social-media.mjs';
import { talkFilm, TALK_FILMS } from '../talk-film.mjs';
import * as videography from './videography.mjs';
import * as studio from './photography-studio.mjs';
import * as videoEditing from './video-editing.mjs';
import * as seo from './seo.mjs';
import * as weekend from './weekend-tutorials.mjs';
import { photographyGallery } from '../photography.mjs';
import { sectionHead, btn } from '../helpers.mjs';
import { BRANDING_PROJECTS } from '../site.mjs';
import { collectionCards, brandFilmSection } from '../pages/collections.mjs';

/* Every service with its own interactive page. `top` is everything above "What we deliver". */
export const CRAFT = {
  'brand-identity': {
    styles: ['craft.css', 'brand-identity.css'], scripts: ['kit.js', 'mark.js', 'brand-identity.js'],
    top: (s, group, r) => `${brandIdentity.hero(s, group, r)}

${brandIdentity.drawn(s)}

${shelf(r)}

<section class="section section--flush-top">
  <div class="container">
    ${sectionHead({ label: 'Logo Branding', title: 'Dar Albahja brand presentations.' })}
    ${collectionCards(BRANDING_PROJECTS, { headingTag: 'h3', action: 'Open brand presentation' })}
    <div class="center-actions">${btn({ href: `${r}logo-branding.html`, text: 'Explore Logo Branding', variant: 'ghost' })}</div>
  </div>
</section>`
  },
  'seo': {
    styles: ['craft.css', 'seo.css'], scripts: ['kit.js', 'seo.js'],
    top: (s, group, r) => `${seo.hero(s, group, r)}\n\n${seo.journey()}\n\n${seo.lab()}\n\n${seo.steps(s)}`
  },
  'graphic-design': {
    styles: ['craft.css', 'graphic-design.css'], scripts: ['kit.js', 'poster.js', 'graphic-design.js'],
    top: (s, group, r) => `${graphicDesign.hero(s, group, r)}\n\n${graphicDesign.plates(s)}`
  },
  'white-label': {
    styles: ['craft.css', 'white-label.css', 'white-label-wall.css'], scripts: ['kit.js', 'white-label.js', 'white-label-wall.js'],
    top: (s, group, r) => `${whiteLabel.hero(s, group, r)}\n\n${whiteLabelGallery(r)}\n\n${whiteLabel.yours(s, r)}`
  },
  'motion-design': {
    styles: ['craft.css', 'ai-projects.css', 'motion-design.css', 'motion-stories.css'], scripts: ['kit.js', 'motion-design.js', 'ai-projects.js', 'motion-stories.js'],
    top: (s, group, r) => `${motionDesign.hero(s, group, r)}\n\n${motionDesign.stories(r)}\n\n${motionDesign.sting(s, r)}\n\n${brandFilmSection(r).replace('section section--flush-top', 'section')}`
  },
  '2d-animation': {
    styles: ['craft.css', 'ai-projects.css', 'animation-2d.css', 'handmade.css'], scripts: ['kit.js', 'bo.js', 'animation-2d.js', 'ai-projects.js'],
    top: (s, group, r) => `${animation2d.hero(s, group, r)}\n\n${animation2d.passes(s)}\n\n${animation2d.handmade(r)}\n\n${animation2d.moreFilms(r)}`
  },
  '3d-animation': {
    styles: ['craft.css', 'ai-projects.css', 'animation-3d.css', 'handmade.css'], scripts: ['kit.js', 'animation-3d.js', 'ai-projects.js'],
    top: (s, group, r) => `${animation3d.hero(s, group, r)}\n\n${animation3d.handmade(r)}\n\n${animation3d.moreFilms(r)}\n\n${animation3d.story(s, r)}`
  },
  'social-media': {
    styles: ['craft.css', 'ai-projects.css', 'social-media.css', 'talk-film.css'], scripts: ['talk-film.js', 'kit.js', 'bo.js', 'social-media.js', 'social-posts.js', 'social-proposal.js', 'ai-projects.js', 'social-designs.js'], films: socialMedia.ownPostFilms, talk: [TALK_FILMS.villa],
    top: (s, group, r) => `${socialMedia.hero(s, group, r)}\n\n${socialMedia.ownPosts(r)}\n\n${talkFilm(r, TALK_FILMS.villa, { id: 'villa-film', label: 'Reel for CEREVIK', title: 'This reel shows a villa nobody has built.', lead: 'A presenter explains in 47 seconds how architectural plans become a film. We made it tall, so it fills the whole phone.', action: { href: `${r}contact.html?interest=social-media`, text: 'Plan my content' } })}\n\n${socialMedia.stories(r)}\n\n${socialMedia.designs(r)}\n\n${socialMedia.planner(s, r)}\n\n${socialMedia.proposal(r)}`
  },
  'videography': {
    styles: ['craft.css', 'ai-projects.css', 'videography.css', 'handmade.css'], scripts: ['kit.js', 'people.js', 'videography.js', 'ai-projects.js'],
    top: (s, group, r) => `${videography.hero(s, group, r)}\n\n${videography.films(r)}\n\n${videography.day(s)}`
  },
  'photography': {
    styles: ['craft.css', 'photo-studio.css', 'photography.css'], scripts: ['kit.js', 'photo-studio.js', 'photography.js'],
    top: (s, group, r) => `${studio.hero(s, group, r)}\n\n${studio.sheet(s, r)}\n\n${photographyGallery(r)}`
  },
  'video-editing': {
    styles: ['craft.css', 'video-editing.css'], scripts: ['kit.js', 'runner.js', 'video-editing.js'],
    top: (s, group, r) => `${videoEditing.hero(s, group, r)}\n\n${videoEditing.timeline(s)}`
  },
  'weekend-tutorials': {
    styles: ['craft.css', 'weekend.css'], scripts: ['kit.js', 'poster.js', 'weekend.js'],
    top: (s, group, r) => `${weekend.hero(s, group, r)}\n\n${weekend.live(s)}`
  }
};
