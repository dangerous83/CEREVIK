import corporate from './corporate.mjs';
import estate from './estate.mjs';
import food from './food.mjs';
import luxury from './luxury.mjs';
import partner from './partner.mjs';
import product from './product.mjs';
import whitelabel from './whitelabel.mjs';

/* The seven pages with a tailored quote, in the order of the panel. parts.mjs has what they share, each file here one page. */
export const campaigns = [estate, luxury, food, corporate, whitelabel, product, partner];
