import { imagePath } from '../media.mjs';
import { SITE } from '../site.mjs';
import { icon, esc, btn, label } from '../helpers.mjs';
import { pageHero } from '../components.mjs';

export const privacy = {
  path: 'privacy.html',
  title: 'Privacy Notice',
  description: 'How CEREVIK handles the information you share through this website.',
  nav: '',
  bodyClass: 'page-legal',
  body: r => `
${pageHero({ r, artwork: 'technology', crumbs: [['', 'Privacy']], label: 'Legal', title: 'Privacy notice.', lead: 'Last updated 2 January 2027. Plain language, no surprises.' })}
<section class="section section--flush-top">
  <div class="container prose" data-reveal>
    <h2>What we collect</h2>
    <p>When you send a brief or subscribe to updates, we receive the details you choose to share, such as your name, email address, company, phone number, project information and any files you attach.</p>
    <p>When you send a brief, we also keep the country it was sent from, so that we know where our enquiries come from.</p>
    <h2>How we use it</h2>
    <p>We use these details only to respond to your enquiry, prepare proposals and, if you subscribed, send occasional updates. We do not sell or rent your information.</p>
    <h2 id="cookies">Cookies and storage</h2>
    <p>This website stores preferences such as audio settings and your answer to the cookie question in your browser. Admin sign-in uses a secure, HttpOnly session cookie that expires after eight hours.</p>
    <p>Analytics cookies are set only after you press Accept: one small cookie of our own and the cookies of Google Analytics. When you press Decline, this website stops counting your visit, does not use Google Analytics and removes the analytics cookies it had set. We remember your answer for one year.</p>
    <p><span role="status" data-cookies-state></span> <button class="link-btn" type="button" data-cookies-open>Change your cookie settings</button></p>
    <h2>WhatsApp</h2>
    <p>The WhatsApp button opens WhatsApp with a message you can read and change first. This website does not store that message. Once you send it, WhatsApp handles it under its own terms and privacy policy.</p>
${SITE.crmPhilippines ? `    <p>When you write to our Philippine WhatsApp number for the first time, your messages, your number, your profile name and our answers may be kept in our private sales workspace, so that our sales team can answer you and follow up. They reach us through WhatsApp and Kapso, the service that connects our number. Older chats and private contacts are not kept there. To see or delete what we keep about you, email us.</p>
` : ''}${SITE.whatsappAgent ? `    <p>Our WhatsApp number may be answered by an AI assistant, and it says so in its first message. The number shown in the chat, your profile name and what you write reach us through WhatsApp and Kapso, the service that connects our number. An AI model on Cloudflare reads them to write the answer, and we save the chat and a short summary for our team for 90 days. Ask for a person at any time, or send STOP and the assistant writes no more. To have your chat deleted, email us.</p>
` : ''}${SITE.assistantAI ? `    <h2>The CEREVIK assistant</h2>
    <p>When you write to the assistant in the corner, your message and the last few messages of that chat go to an AI model on Cloudflare, which writes the answer. We do not save the chat, and it is gone when you leave the page. Cloudflare says that it does not keep these messages after answering and does not train AI models with them. Please do not type passwords, payment details or other sensitive information.</p>
    <p>The AI Creative Lab works the same way: when you ask it for a film, the idea you type goes to an AI model on Cloudflare, which writes the film, and this website does not save it unless you send it to us with a project brief.</p>
    <p>To prevent misuse we count questions with a code made from your network address and a random key that changes every midnight. The answers are automated and can be wrong. Only a written quotation confirms a price or a date.</p>
` : ''}    <h2>Website analytics</h2>
    <p>We record which pages are opened, how long they are in view and how far down they are read. We also record the referring website, approximate country, device category and activity such as clicks on contact links, opening the assistant or the WhatsApp window, project-brief starts and submission requests. Analytics never includes the names, email addresses, phone numbers or messages entered in forms, or page query strings${SITE.adSource ? ', apart from the short code of our own ads' : ''}.</p>
    <p>When you open one of our named social campaign links, we may record only its fixed channel label (LinkedIn, Instagram, Facebook or TikTok) with the counted page visit. We do not record the original query string or any personal information from that link.</p>
    <p>To count the people of one day, our server turns your network address and browser type into a code, using a random key that changes every midnight. Once the old key is deleted, the code can no longer be traced back to you or linked to another day. Raw IP addresses are not stored in our analytics database.</p>
    <p>Before you answer the cookie question, we count the pages you open without keeping anything for it in your browser. After you press Accept, a random identifier in your tab’s session storage joins the pages of one visit. It is renewed after 30 minutes without activity, ends with the tab and is not used to follow you across other websites. After you press Decline, we count nothing more.</p>
    <p>To tell new visitors from returning ones, a small cookie called __Host-cerevik_seen keeps the date of your last visit in your browser. It is set only after you press Accept. It holds no name and no identifying number, and it is deleted 90 days after your last visit. We store that date with the record of your next visit.</p>
    <p>We only count visits in which somebody uses the page, and we never record what you type. Analytics is processed on Cloudflare, which also measures how fast our pages load, without cookies and whatever you choose. Detailed records are kept for up to 90 days. After that only daily totals remain, and they say nothing about individual visitors. When your browser sends a supported Do Not Track or Global Privacy Control signal, we take it as a no and do not ask.</p>
${SITE.adSource ? `    <h2>Our own ads</h2>
    <p>The link of our ads ends in a short code that names the ad, not you. We count how many people each ad brings, and when you send a brief, we keep the code with it. After you press Accept, your tab remembers the code until you close it. After you press Decline, we do not use it.</p>
` : ''}    <h2>Google Analytics</h2>
    <p>We use Google Analytics through Google Tag Manager (GTM-TCFV9DXW) to understand visits and website usage, and only after you press Accept. Until then nothing is loaded from Google Analytics. It uses cookies and processes device, browser, page and usage information on Google's systems. Our installation sends the address of a page without its query string, except for the names of our own campaigns (utm). It also tells Google when a brief was sent, a film was watched or a contact link was clicked, never with names, contact details or texts. Advertising storage, advertising personalisation and advertising user-data consent stay denied.</p>
    <h2>Keeping it safe</h2>
    <p>Enquiries and newsletter requests are saved in a private Cloudflare-hosted inbox for up to 90 days, accessible only to authorised administrators. Email notification delivery is tracked separately. We use our configured email delivery service (FormSubmit or Resend) to notify info@cerevik.com about project enquiries and newsletter signup requests. Your browser may send the details to that service directly. The submitted details are processed by that service for email delivery. The studio also receives an encrypted notification about new enquiries on its own devices. Trashed enquiries can be restored for up to 30 days, within the overall 90-day retention period. You can also email us directly at <a href="mailto:${SITE.email}">${esc(SITE.email)}</a>.</p>
    <p>Files you attach to a brief are kept in private storage at Cloudflare. They are never public, only authorised administrators can open them after signing in, and they are deleted together with your enquiry. They are not sent through the email delivery service, which only receives their names and sizes.</p>
    <p>Only our CEO can use the AI agent in our private panel. To answer, an AI model on Cloudflare reads what is saved there, which can include your enquiry. It never opens the files you attach. ElevenLabs, a voice service, then speaks the answer and receives only the words that are spoken.</p>
    <p>Forms are sent over HTTPS and filtered for spam. Only the people who need your enquiry to reply can see it.</p>
    <h2>Retention</h2>
    <p>We keep enquiry details only as long as needed to respond and for legitimate business records, then delete them.</p>
    <h2>Your choices</h2>
    <p>You can ask to access, correct or delete your information at any time by writing to <a href="mailto:${SITE.email}">${esc(SITE.email)}</a>.</p>
    <h2>Questions</h2>
    <p>If anything here is unclear, just ask. We are happy to explain. Technical contacts can also find our <a href="${r}.well-known/security.txt">security.txt</a>.</p>
    <h2>TikTok ad measurement</h2>
    <p>On our home, contact and campaign pages, we use the TikTok Pixel only when you deliberately tick the optional TikTok box and press Accept. An earlier acceptance of analytics alone does not enable TikTok. The Pixel helps TikTok measure and optimize our advertising. It may store first-party advertising cookies and processes browser and device information, IP address, page information, ad click identifiers and events such as a successfully submitted enquiry. We do not pass the contents of enquiry forms or enable enhanced customer matching. TikTok processes the measurement data under its own <a href="https://www.tiktok.com/legal/page/row/privacy-policy/en" target="_blank" rel="noopener noreferrer">privacy policy</a>. You can decline or withdraw this choice at any time using Cookie settings. Your ability to contact us is the same either way.</p>
  </div>
</section>
`
};

export const terms = {
  path: 'terms.html',
  title: 'Terms of Use',
  description: 'Terms for using the CEREVIK website and making project enquiries.',
  nav: '', bodyClass: 'page-legal',
  body: r => `
${pageHero({ r, artwork: 'technology', crumbs: [['', 'Terms']], label: 'Legal', title: 'Terms of use.', lead: 'Last updated 23 December 2026. Clear expectations, from the first conversation.' })}
<section class="section section--flush-top"><div class="container prose" data-reveal>
  <h2>About these terms</h2>
  <p>These terms explain how you may use the CEREVIK website and its service information. CEREVIK is based in the Philippines and works with clients internationally. For questions, contact <a href="mailto:${SITE.email}">${esc(SITE.email)}</a>.</p>
  <h2>Website information and enquiries</h2>
  <p>Service descriptions, galleries and other website material help you explore our work and discuss a potential project. Sending a brief, choosing a design or requesting a quotation does not by itself confirm an order, reserve production time or create a paid project.</p>
  <h2>Project scope and payment</h2>
  <p>Deliverables, fees, currency, payment milestones, timelines, revisions, support and any cancellation or refund arrangements will be set out in your written quotation or project agreement. Please review and agree those details before work starts. Additional requests may require an updated scope and price.</p>
  <h2>White Label designs and previews</h2>
  <p>Gallery images are visual design references. A preview is not a live website, a promise of every pictured feature, or an immediate purchase. The final layout, content, functionality, licensing, hosting and launch arrangements are confirmed for each project.</p>
  <h2>Content and intellectual property</h2>
  <p>Website artwork, branding, text and portfolio materials may belong to CEREVIK, our clients or their respective rights holders. You may browse and share links to the website. Reusing, reselling or modifying protected material requires the relevant permission or licence. Ownership and usage rights for commissioned work are addressed in the project agreement.</p>
  <h2>Material you provide</h2>
  <p>Please provide accurate contact and project details, and supply only material you have permission to use. Do not submit confidential credentials, payment-card details or sensitive personal information through a general enquiry form.</p>
  <h2>Acceptable use</h2>
  <p>Do not use this website to send spam, impersonate another person, upload malicious material, interfere with its operation or access private areas without permission.</p>
  <h2>AI-assisted work</h2>
  <p>Some creative services use AI-assisted tools under human direction. The production approach, review process and rights requirements for your deliverables will be discussed as part of the project scope. Website examples do not guarantee an identical result for another brief.</p>
  <h2>Forms, newsletters and external services</h2>
  <p>Project enquiries and newsletter signup requests use FormSubmit for delivery. External services and linked websites have their own terms and privacy practices. A submission confirmation indicates that the form service accepted a request; it does not guarantee delivery to an inbox. If a request is urgent or you do not receive a reply, email <a href="mailto:${SITE.email}">${esc(SITE.email)}</a>. You may ask us to stop newsletter updates at any time.</p>
  <h2>Availability and updates</h2>
  <p>We aim to keep this website accurate and available, but content, links and service availability may change. We may update these website terms and show the revision date here. Specific project commitments remain governed by the agreement for that project.</p>
  <h2>Privacy and contact</h2>
  <p>Read our <a href="${r}privacy.html">Privacy notice</a> for information about forms and website analytics. Contact us at <a href="mailto:${SITE.email}">${esc(SITE.email)}</a>, PH <a href="tel:+639678798809">+63 967 879 8809</a> or UAE <a href="tel:+971561643886">+971 56 164 3886</a>.</p>
</div></section>`
};

export const notFound = {
  path: '404.html',
  root: `${new URL(SITE.url).pathname.replace(/\/$/, '')}/`,
  title: 'Page not found (404)',
  description: 'This page could not be found.',
  nav: '',
  bodyClass: 'page-404',
  body: r => `
<section class="lost is-dark">
  <img class="lost__backdrop" src="${imagePath('sketch', r)}" alt="" width="1680" height="945">
  <canvas class="silk silk--page" data-silk="hero" aria-hidden="true"></canvas>
  <div class="container lost__inner">
    ${label('Page not found')}
    <h1 class="display lost__code">404</h1>
    <p class="lead">This page drifted out of focus. Let’s bring you back to a shared direction.</p>
    <div class="page-hero__actions">${btn({ href: `${r}index.html`, text: 'Back to home', cls: 'btn--magnetic' })}${btn({ href: `${r}contact.html`, text: 'Contact us', variant: 'ghost' })}</div>
  </div>
</section>
`
};
