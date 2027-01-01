# Ads Intelligence

Open /admin#reach under Marketing with a fresh CEO sign-in. The owner proof used by Cyber Intelligence is required. This page cannot be delegated through team access.

1. Add an MP4 up to 95 MB and scrub to the cover. The initial title determines the stable slug. A draft stays private.
2. Set a client label, audience and market. These fields help organize and write the campaign. They do not purchase targeting. Add the English title and description and, if available, a transcript. Supply both Arabic fields for the Arabic version.
3. Review rights and publish the page. This makes the original video, JPEG, and public text available without a password. Use only approved material. Changes require another publication. Client labels stay internal. Review generated copy separately.
4. Review one destination at a time. The first social planner shares approved copies with its authorized editors. The independent second planner supports connected TikTok and YouTube channels. For YouTube confirm audience, format and visibility. Private is the initial visibility. A manual YouTube package also works without a connection. The time picker uses the browser's local time. Verify scheduled or uncertain posts under the selected planner's Your posts.
5. Check /films, /video-sitemap.xml and the EN/AR watch URLs. Submit the video sitemap in Search Console for the production domain after first publication. Inspect individual URLs for indexing. Exposure depends on the platform.
6. Website starts, ends and contact clicks count once per event per consenting page load. The channel comes from a fixed list of source labels. These counts do not identify viewers or measure completed enquiries. No paid ads are launched.
7. Taking a page offline blocks new website requests and removes internal and sitemap links. Downloaded files, cached previews, planner copies and posts remain independent. Cancel each scheduled post or remove it at its destination separately.

## Operations

The existing ANALYTICS_DB, FILM_BUCKET and optional AI bindings are used. The owner dashboard initializes two additive tables on first open. Originals are stored under reach/ until the owner removes a private film. Keep the bucket private. Monitor storage and delivery usage. Only the dedicated watch routes can serve approved copies. Protect the original social and social2 namespaces and their separate account settings. The second planner requires its existing BUFFER_SECOND_SECRET.

Pages previews use only CYBER_PREVIEW_DB and REACH_PREVIEW_BUCKET. Keep both isolated from production. Live social delivery is disabled in previews. An unconfigured cloud preview cannot upload. Run the temporary local preview with Node 24 and `node tools/preview-cyber.mjs --reach`. Use a sample file. Closing the preview clears its in-memory data.

Tests run with `node tools/check-reach.mjs` and `node tools/check-buffer-second.mjs`. Both use synthetic data and simulated providers. For an isolated browser check use `node tools/check-reach-ui.mjs path/to/test.mp4` with Playwright and a short playable MP4.
