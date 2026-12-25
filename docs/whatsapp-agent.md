# The WhatsApp agent

An AI that answers clients on a WhatsApp number of the studio and leaves one message per client in the inbox of the panel. It is **off** until three things are true: the owner saved the keys of a number in the panel (*Settings, WhatsApp agent*), he pressed *Switch it on*, and `SITE.whatsappAgent` in `src/site.mjs` is `true`. That last one also puts a paragraph on the privacy page, so change it only after the owner has read and approved those words.

| Part | Where |
|---|---|
| What it says, languages, ready-made questions, last look at every answer | `server/wa-brain.mjs` |
| Messages from Meta, sending, chats, the message in the inbox, the panel's requests | `server/whatsapp.mjs` |
| The address Meta calls | `functions/api/whatsapp.js` (`/api/whatsapp`) |
| The page in the panel, the test chat, the chat under a message | `assets/js/admin-whatsapp.js`, `assets/css/admin-whatsapp.css` |

- **Two ways to connect.** *A separate number* goes directly to Meta (`meta`): the number must not be in a WhatsApp app. *The current number* (`kapso`) stays in the WhatsApp Business app: Meta allows that only through a partner, and Kapso passes Meta's own messages on. Only official ways: unofficial tools can get a number banned.
- **Is it from Meta?** Every message is checked against the secret (HMAC of the raw text) before it is read. A wrong one gets 401 and the panel says so.
- **Saved first, answered after.** If saving fails, Meta gets an error and brings the message again. A message that comes twice is answered once. An answer that got lost is made up for by the pulse.
- **What clients write is only text**: a message to answer for the AI, plain text in the panel. An answer with a price, a period, a promise, a booking, an unknown number or address, a name in `BARRED`, or a claim to be a person is never sent; a ready-made one goes out instead.
- **Stepping back:** a wish for a person is passed on at once, with a pop-up. *Answer on WhatsApp* and *Stop the assistant in this chat* keep it quiet for a day. With the shared number it is also quiet for three hours after each message the owner writes himself. STOP ends the chat until START.
- **Limits:** 12 answers in ten minutes and 40 a day for one client, 200 new clients a day. The AI shares the 280 free answers a day with the assistant on the website; after that ready-made questions take the message (English, Arabic, Tagalog).
- **Kept for 90 days** after the last message. *Delete forever* in the inbox removes the chat too.
- **Costs** (Meta's price page of 30 September 2026): 1,000 answers a month are free for each number, also without a payment method. Without one, nothing more goes out after that until the next month.
