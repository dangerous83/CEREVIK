// Generated CEREVIK editorial artwork. Paths are local for GitHub Pages and custom hosts.
export const NEW_ART = {
  "animation-capability": "Emerald glass motion installation with orbiting loops and a luminous sphere",
  "ai-commercial-cover": "AI commercial concept of a running shoe surrounded by a mint liquid splash",
  "brand-film-cover": "Cinematic brand film concept with a figure approaching an emerald-lit doorway",
  "phone-campaign": "Luxury audio campaign concept with emerald and black headphones",
  "client-consultancy": "Refined consultancy meeting space overlooking a city skyline",
  "client-investment": "Emerald architectural model of a property development",
  "client-portfolio": "Photography portfolio book and art direction studies",
  "client-residences": "Modern luxury residence and a tranquil reflecting pool",
  "client-vision": "Precision optical lenses and transparent eyewear",
  "client-business": "Sculptural corporate reception in emerald light",
  "client-shipping": "Cargo ship beside an illuminated freight terminal",
  "client-interior": "Crafted curved ceiling fins and wall partitions",
  "client-ice": "Transparent tube ice in a clean industrial production line",
  "web-showcase": "Distinct website concepts displayed in a digital design gallery",
  "script-development": "Script notebook, shot diagrams and a writing workstation",
  "image-generation": "Art direction workstation with varied product lighting studies",
  "delivery-formats": "Coordinated campaign artwork across three delivery formats",
  "identity-system": "Coordinated unbranded stationery and identity materials",
  "key-visual": "Sculptural emerald glass prism and a precise arc of light",
  "web-experience": "Creative website concept on a laptop and smartphone",
  "social-campaign": "Coordinated social media campaign imagery and portrait layouts",
  "work-archive": "Curated creative work displayed on a gallery wall",
  "naming-system": "Typographic and geometric identity studies on a design desk",
  "graphic-print": "Tactile graphic design prints and layered paper compositions",
  "wireframe-design": "Wireframes and interface studies on a designer workstation",
  "white-label-sites": "Distinct rebrandable website concepts on physical display screens",
  "editing-timeline": "Detailed video editing timeline and colour finishing workstation",
  "photo-studio": "Professional still life photography set with controlled lighting",
  "creative-workshop": "Hands-on creative workshop in an emerald-lit studio",
  "product-3d": "Dimensional product render with emerald glass and dark metal",
  "character-2d": "Illustrated characters and a cinematic two-dimensional scene",
  "agency-team": "Creative team collaborating around a studio worktable",
  "workspace-review": "Project review interface and organised creative workspace",
  "platform-network": "Connected physical digital platform displays in a dark studio",
  "asset-library": "Organised identity assets, material samples and brand library",
  "campaign-analytics": "Abstract campaign performance dashboard on a black monitor",
  "touchscreen-kiosk": "Elegant interactive touch display in an exhibition space",
  "cinema-screen": "Large cinema screen in a dark premium screening room"
};

export const ART = {
  ...NEW_ART,
  brand: 'Brand identity stationery in emerald and mint',
  web: 'Responsive website concept across desktop, tablet and phone',
  studio: 'Dark creative studio with mint lighting',
  production: 'Cinema camera in an emerald-lit production studio',
  sculpture: 'Translucent mint surfaces converging into a glass sculpture',
  strategy: 'Creative brief, notebook and brand colour studies',
  storyboard: 'Art director sketching a cinematic storyboard',
  editing: 'Professional colour grading and video editing suite',
  social: 'Coordinated social campaign cards and smartphone',
  packaging: 'Emerald glass bottle and premium packaging concept',
  sketch: 'Mint pencil concept study of the finished glass sculpture',
  illustration: 'Layered illustrated landscape in emerald and mint',
  logistics: 'Freight containers and cargo operations under emerald night lighting',
  architecture: 'Sculptural architectural interior in emerald light',
  wellness: 'Clear water and clean glass in a dark wellness still life',
  technology: 'Precision glass and metal technology installation',
  agriculture: 'Fresh leaves with dew in a dark sustainable landscape'
};
// New artwork is a single optimised WebP; existing images retain their smaller card variant.
export const imagePath = (key, r = '', size = 'full') => `${r}assets/img/editorial/${key}${size === 'card' && !NEW_ART[key] ? '-card' : ''}.webp`;
export const serviceArt = slug => ({
  'brand-identity': 'brand', 'web-ui-ux-design': 'web', 'graphic-design': 'graphic-print',
  'white-label': 'white-label-sites', 'motion-design': 'sculpture', '2d-animation': 'illustration',
  '3d-animation': 'product-3d', 'ai-video': 'storyboard', 'social-media': 'social',
  videography: 'production', photography: 'photo-studio', 'video-editing': 'editing',
  'weekend-tutorials': 'creative-workshop'
}[slug] || 'studio');
export const serviceGalleryArt = (slug, index) => ({
  'brand-identity': ['identity-system', 'naming-system', 'packaging'],
  'web-ui-ux-design': ['wireframe-design', 'web-experience', 'delivery-formats'],
  'graphic-design': ['naming-system', 'identity-system', 'work-archive'],
  'white-label': ['web', 'web-experience', 'wireframe-design'],
  'motion-design': ['cinema-screen', 'key-visual', 'editing-timeline'],
  '2d-animation': ['cinema-screen', 'character-2d', 'storyboard'],
  '3d-animation': ['cinema-screen', 'sculpture', 'packaging'],
  'ai-video': ['cinema-screen', 'image-generation', 'product-3d'],
  'social-media': ['social-campaign', 'client-portfolio', 'delivery-formats'],
  videography: ['cinema-screen', 'editing-timeline', 'editing'],
  photography: ['packaging', 'client-portfolio', 'client-vision'],
  'video-editing': ['editing-timeline', 'storyboard', 'cinema-screen'],
  'weekend-tutorials': ['script-development', 'wireframe-design', 'agency-team']
}[slug] || ['brand', 'web', 'production'])[index - 1];
export const workArt = type => ({ 'Identity system': 'identity-system', 'Integrated campaign': 'social', 'Key visual': 'key-visual', Website: 'web-experience', Packaging: 'packaging', 'Social campaign': 'social-campaign', 'Naming & identity': 'naming-system', Platform: 'technology', Editorial: 'illustration' }[type] || 'sculpture');
export const processArt = title => ({ Brief: 'strategy', 'Script & prompts': 'script-development', Storyboard: 'storyboard', Create: 'image-generation', 'Human refinement': 'editing', Delivery: 'delivery-formats' }[title] || 'studio');
export const clientArt = site => ({
  INOW: 'architecture', CREAIVA: 'studio', ITSEC: 'technology', SecureVisa: 'client-consultancy',
  'Malath Investment': 'client-investment', 'Global Harvest': 'agriculture', 'Tina Port': 'client-portfolio',
  UHUD: 'client-residences', Alcon: 'client-vision', 'Kangen Water 4 Life': 'wellness', ILS: 'logistics',
  Koll: 'client-business', 'MTS GmbH': 'client-shipping', Arcane: 'client-interior', FPH: 'client-ice',
  'Alvin Workspace': 'web'
}[site.name] || 'web-showcase');
