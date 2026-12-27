# Sales handbook (`/admin#handbook`)

What a new colleague in sales needs to know: every service in plain words, how to offer it, a guide in sixteen short chapters, nineteen ready messages, and everything as a PDF. English and Tagalog (the owner's wish, 27 December 2026).

| Part | File |
|---|---|
| Texts of the services, one file each | `src/handbook/services/*.txt` |
| Texts of the guide, one file per chapter | `src/handbook/guide/*.txt` |
| Messages and emails, the hint of the day | `src/handbook/messages.txt`, `src/handbook/hints.txt` |
| Buttons and headings in both languages | `src/handbook/labels.mjs` |
| Reads the texts, puts in prices and links | `src/handbook.mjs` |
| Look and behaviour in the panel | `assets/css/admin-handbook.css`, `assets/js/admin-handbook.js` |
| Hands out texts and PDFs after the login | `server/handbook.mjs`, called by `server/analytics.mjs` |
| Look of the PDFs | `src/handbook/print.mjs` |
| Tools | `tools/handbook-samples.mjs`, `tools/handbook-pdf.mjs`, `tools/check-handbook.mjs` |

## Changing something

1. Change the text file. English stands after `=== en`, Tagalog after `=== tl`. Change both.
2. Then run these four, in this order:

```bash
node tools/build.mjs
node tools/handbook-pdf.mjs
node tools/build.mjs
node tools/check-handbook.mjs
```

The second one makes only the PDFs that changed. The third one tells the panel about them. The fourth one stops when a price, a link, a picture or a PDF is old.

- **Prices** are never written as numbers. `$branding1` is the first package of `branding` in `src/site.mjs`. When a price changes there, the handbook and the PDFs follow.
- **Samples** stand in the head of a file: `show: /logo-design, /pricing#branding`. The text after `show:` in each language needs one line per address. A new address needs a picture: `node tools/handbook-samples.mjs`. After a new design of the website: `node tools/handbook-samples.mjs --all`.
- **A new service**: a new file `17-name.txt`, a picture in `assets/img/handbook`, and the steps above. The numbers "sixteen" and "nineteen" in `labels.mjs` are words, so change them by hand.
- **Gaps in a message**: `{client}`, `{company}`, `{service}`, `{price}` and so on. Their names stand in `labels.mjs` under `fields`.

## Rules

- **Never in a public file.** `admin.html`, the scripts and the search of the website are open to everybody, so the texts must not stand there. They come from `/api/admin/handbook`, and only after the login. The address `/server/…` answers "not found". `check-handbook.mjs` looks after this.
- The repository on GitHub is public. Whoever looks there can read the texts. So nothing secret belongs in them: no passwords, no bank details, no client data, no limits for a discount.
- Only what is true. No promise the website does not make, no invented numbers. A crossed-out price says where it comes from.
- Advertising calls and messages to private people in the UAE follow Cabinet Resolutions 56 and 57 of 2024. Chapter 5 and the first messages are written for that. Read them again when the law changes.
- What somebody ticks (known, read, the language) stays in their browser. What they type into a message is not kept at all.
