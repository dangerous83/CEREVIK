import { handleWhatsApp } from '../../server/whatsapp.mjs';

// Meta calls this address for every WhatsApp message (server/whatsapp.mjs). Without saved keys it answers "Not found".
export const onRequest = handleWhatsApp;
