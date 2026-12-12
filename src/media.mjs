// Generated CEREVIK editorial artwork. Paths are local for GitHub Pages and custom hosts.
export const ART = {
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
export const imagePath = (key, r = '', size = 'full') => `${r}assets/img/editorial/${key}${size === 'card' ? '-card' : ''}.webp`;
export const serviceArt = slug => ({
  'brand-identity': 'brand', 'web-ui-ux-design': 'web', 'graphic-design': 'brand',
  'white-label': 'web', 'motion-design': 'sculpture', '2d-animation': 'illustration',
  '3d-animation': 'sculpture', 'ai-video': 'storyboard', 'social-media': 'social',
  videography: 'production', photography: 'production', 'video-editing': 'editing',
  'weekend-tutorials': 'studio'
}[slug] || 'studio');
export const sectorArt = category => ({ corporate: 'studio', logistics: 'logistics', tech: 'technology', realestate: 'architecture', healthcare: 'wellness', creative: 'agriculture' }[category] || 'web');
export const workArt = type => ({ 'Identity system': 'brand', 'Integrated campaign': 'social', 'Key visual': 'sculpture', Website: 'web', Packaging: 'packaging', 'Social campaign': 'social', 'Naming & identity': 'brand', Platform: 'technology', Editorial: 'illustration' }[type] || 'sculpture');
export const processArt = title => ({ Brief: 'strategy', 'Script & prompts': 'strategy', Storyboard: 'storyboard', Create: 'sculpture', 'Human refinement': 'editing', Delivery: 'web' }[title] || 'studio');

// More specific subjects where a broad sector does not describe the business.
export const clientArt = site => ({ INOW: 'architecture', CREAIVA: 'studio', SecureVisa: 'web', 'Malath Investment': 'architecture', 'Tina Port': 'brand', Koll: 'brand', FPH: 'wellness', 'Alvin Workspace': 'web' }[site.name] || sectorArt(site.category));
