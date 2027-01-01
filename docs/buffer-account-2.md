# Buffer Account 2 (CEO only)

Account 1 remains on /admin#social and uses its original social:account record, tables and storage. Account 2 is on /admin#social2 and has a separate API route, account record, queue, media namespace and synchronization. Account 2 allows only the existing server-authenticated Alvin identity, never a delegated social-media permission.

## Provision and verify in preview

1. Configure a **secret** named BUFFER_SECOND_SECRET in the CEREVIK Cloudflare Pages project, on the server. Generate 32 random bytes in hex with `openssl rand -hex 32`. Store this value securely and keep a recoverable copy in an authorized secret manager. Do not add it to source, frontend variables, logs, or chat. Use an isolated preview environment with separate D1/R2 bindings and a separate secret for testing; do not connect the original production Buffer account in preview.
2. In the separate Gmail Buffer account, connect TikTok and YouTube and create a scoped API key with account/organization/channel read, post read/write/delete and asset read/write access as available in Buffer.
3. Sign into CEREVIK as Alvin. Open Marketing → Buffer Account 2 · TikTok & YouTube. Enter the second key in its password field. The app encrypts it using AES-256-GCM before persisting it. Never send it in chat or put it in GitHub.
4. Confirm the account Gmail and detected channels; check that Account 1 still shows its original channels and existing drafts. A key belonging to Account 1, a shared organization or a different Gmail account is rejected.
5. Upload one valid MP4 (up to 95 MiB per post), use the preview, generate optional copy, pick a TikTok frame, enter YouTube title/category/format/visibility, and save a draft; check that it is visible only to Alvin. Dates may be entered in Philippines, UAE, Saudi Arabia, Singapore or UTC time.
6. In an isolated preview with mocked Buffer, verify schedule/edit/remove/publish-now and unauthorized attempts. Then use a private YouTube test or other explicitly authorized non-public operation to validate the actual API and connected channels. Do not publish or schedule public test content without approval.
7. Run `node tools/build.mjs`, `node tools/check-buffer-second.mjs`, `node tools/check-access.mjs`, `node tools/check-cover.mjs` and `node tools/check-buffer-second-ui.mjs` with Playwright Chromium installed. Set CHROMIUM_PATH if a non-default executable is used. Run the UI test against the build at desktop and mobile sizes before merging.

## API behavior

- Reference: https://developers.buffer.com/guides/posts-and-scheduling.html , https://developers.buffer.com/guides/hosting-media.html , https://developers.buffer.com/types/YoutubePostMetadataInput.html , https://developers.buffer.com/types/EditPostInput.html .
- TikTok frame selection uses the video asset thumbnailOffset (milliseconds). YouTube does not support thumbnailOffset via Buffer; select the cover directly on YouTube where supported. Account 2 does not rewrite the video or simulate a cover upload.
- YouTube text supplies description; metadata includes title, format, category, visibility, made-for-kids and optional AI disclosure. A Short must be vertical or square and no longer than 3 minutes. The provider validates remaining channel/media/plan constraints.
- Buffer creates, retrieves, edits and deletes its own posts. The planner's drafts are local. Removing a sent entry hides it locally; it does not delete the video from the social network. Disconnect removes only the encrypted key locally; remote scheduled posts remain at Buffer. Reconnect the same Gmail and organization for history and remote IDs to remain associated.
- Notification-only and approval-required responses are shown as requiring action, never as confirmed automatic publication. The provider's status is reconciled before the planner claims automatic success. If an uncertain request cannot be matched, inspect Buffer manually before any retry.
- Key rotation here means reconnect with a replacement Buffer key for the same account. Rotating BUFFER_SECOND_SECRET itself requires a controlled re-encryption migration (not automated); losing it prevents decrypting the old credential.
- Account 2 uses the same infrastructure bindings and Cloudflare AI budget as Account 1, but has separate D1 records, R2 object paths, AI counters, queue polling markers and alert IDs. Total infrastructure quotas still apply.

## Additive storage migration

Schema version 12 introduces social2_account (encrypted token and organization), social2_posts (including YouTube settings and timezone), social2_posts_due index and social2_media. The primary account key and database rows are not migrated or rewritten. In the event of rollback, the second tables can remain intact until the issue is investigated; its remote Buffer schedule is independent of deployment.
