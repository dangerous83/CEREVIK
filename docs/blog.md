# The Blog (`/blog`)

- **Articles** are text files in `src/blog/`: `name.md`, in English only (the owner's wish, 30 December 2026: no Arabic until a visitor presses the language button). The name becomes the address: `/blog/name`. After `node tools/build.mjs` an article stands on the Blog page, in the sitemap, in the search and in the structured data by itself, the newest first. The five guides (`/guides/...`) are listed there too and keep their addresses.
- On an English article the language button leads to `/ar/blog`, and the Arabic Blog does not list it. If he ever wants an article in Arabic too, add `name.ar.md` beside it (`title`, `headline`, `seo_title`, `description`, `lead` and the text): it gets its Arabic page by itself.
- **A file in `src/blog/` is public after the next push to `main`.** The owner reads every article first and says yes. Drafts never go into this repository.
- The build stops and says what is missing.

```
---
title: Short name for the menu trail
headline: The main heading of the page
seo_title: Title for Google, about 50 letters
description: One or two sentences for Google, up to 155 letters
lead: The first sentence under the heading. It also stands on the card.
date: 2026-12-30
topic: ai-video
picture: assets/img/scenes/ai-video.webp
---
## A heading

A paragraph with **strong words** and a [link to our page](/services/ai-video) or [another website](https://example.com).

- a list
```

`topic` is one of the names in `TOPICS` (`src/blog.mjs`). `picture` is a wide picture that is already in the repository. A sharing card of its own is optional (`python3 tools/og-cards.py name`); without one the card of the Blog is used.

### Pictures inside an article

1. `python3 tools/blog-picture.py source.png name` makes `assets/img/blog/name.webp` and `name-sm.webp`: 16:9, light, in two sizes. The source is 1024 by 576 or larger; it is never enlarged.
2. Put this on a line of its own, with an empty line before and after:

```
![What the picture shows, in plain words](assets/img/blog/name.webp "Picture made with AI for this article")
```

The words between `![` and `]` are read to people who can't see the picture, and by Google. The words in quotes stand under it. The same picture can also be the `picture` at the top of the file: it is then the one on the card of the Blog. The owner sees every picture before it goes live. No writing, logos or real people in pictures made with AI, and never shown as client work.

## The posts of Instagram

`server/blog-feed.mjs` asks Buffer once an hour (soon after the planner has sent a post) what is online at cerevik.art, copies the pictures and videos into the film bucket under `blog/`, and `/api/blog` tells the page. The 12 newest posts and reels are shown. Never shown: stories, drafts, planned posts, reminders. Contact lines and hashtags are left off. Three stand in a row on a computer, two on a phone.

A video or picture that is posted twice shows once, the newest (`server/blog-twins.mjs`; `/api/blog` says how many posts were `compared` and how many `repeats` are left off). It compares how heavy each moment of the two videos is, a few minutes after the copy is here. Where it isn't certain it shows both. Not caught: a copy pressed much smaller, cut to another length or with other words on the screen, a video under 14 seconds, and a picture saved again. Not told apart: the same film with only another voice (unless one caption is Arabic). Nothing changes on Instagram or in Buffer.

To take one post off the Blog and leave it on Instagram, put its Buffer number and the end of its Instagram address into `TWICE` in `server/blog-feed.mjs`. (`OFF` there also takes it out of the panel's picture of the profile.)

Buffer learns of a post made in Instagram itself about once a day. A post sent through the planner or Buffer is there at once.
