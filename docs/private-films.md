# NEXO TV films

**Since 22 December 2026 the films are open, without a password.** NEXO TV owns them (CEO: Kurt Reigneir Ilao) and CEREVIK made them as part of the NEXO TV project. The page therefore shows an ownership notice before every film, each time it is clicked. The text is in `src/private-films.mjs`, the Arabic text in `src/locales/ar.mjs`.

A film cannot be opened on its own address: `/api/films/watch/<id>` sends a visitor who types it in the address bar to the film room, so the notice always comes first, and other websites cannot embed the films.

To bring the password back, set `OPEN` to `false` in `server/films.mjs` and restore the password form of `src/private-films.mjs` and `assets/js/private-films.js` from the version history. Everything below describes that locked mode and the storage.


The ten priority films are defined in `src/private-film-data.mjs`. Only their poster images and public titles belong in this repository. The MP4 files must stay in a private Cloudflare R2 bucket, with public `r2.dev` access and public custom domains disabled.

## Deployment configuration

Create a Standard storage R2 bucket named `cerevik-private-films`, then add this binding to `wrangler.jsonc` alongside the existing D1 database:

```json
"r2_buckets": [{ "binding": "FILM_BUCKET", "bucket_name": "cerevik-private-films" }]
```

Set `FILM_PASSWORD` as an encrypted Cloudflare Pages production secret. Never commit the password or expose it in browser code. Redeploy after changing the binding or secret. Preview deployments intentionally remain locked unless separately configured.

Upload the prepared H.264/AAC MP4 files with these exact object keys:

- `four-reason-to-stay.mp4`
- `i-married-a-broke-stranger.mp4`
- `when-we-had-nothing.mp4`
- `sing-me-home.mp4`
- `red-horizon.mp4`
- `last-signal.mp4`
- `perfect-wife.mp4`
- `son-they-told-me-was-dead.mp4`
- `when-heaven-felt-silent.mp4`
- `accidental-investigators.mp4`

The originals remain in the user's saved files. Web copies preserve the original 720 × 1280 framing and audio, with the MP4 metadata moved to the start for streaming.

## Access controls

`/api/films/login` verifies the server secret and issues a separate two-hour HttpOnly, Secure, SameSite=Strict cookie. Session tokens are stored only as SHA-256 digests in D1. Login is limited to five attempts per IP per 15-minute window, using a hashed request identifier. Passwords and raw IP addresses are not stored.

Every request to `/api/films/watch/:id`, including byte-range requests and HEAD requests, must have an active screening session before R2 is accessed. Responses use private/no-store caching and same-origin resource policy. POST operations enforce the Origin header. Logout revokes the session. Missing storage or secret configuration fails closed.

The gate controls viewing access; it is not DRM. An authorised viewer can retain or record content. Do not give clients an administrator password; configure screening access independently with `FILM_PASSWORD`.

## Verification

Verify the build and unauthenticated rejection before launch. Test wrong/correct passwords, login rate limits, logout, native MP4 metadata/playback, seeking through byte-range responses, keyboard/focus behaviour, and mobile layouts. Confirm that no MP4 files or credentials appear in the public Git history or static assets.
