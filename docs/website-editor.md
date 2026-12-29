# Website editor

Open /admin#agent as Alvin and choose **Edit website**. Select a page and language, then speak or type a change. The Dubai example fills in a brief without sending it. Compare the original and proposed text. Ask for a revision, discard the draft or choose **Review & publish** and then **Publish now**. Publishing history links to GitHub and can prepare a reversal for a new review.

## Connections

- Alvin’s editor reads the public main branch for previews before installation. All languages use the same GitHub commit. If GitHub limits anonymous reads, the editor falls back to the deployed site for preview only. Cloudflare AI requests structured changes and can retry once in text mode. To use GPT-6.3 Astra at high reasoning effort for website drafts, open **Website AI settings** and enter a project API key with model read and Responses permissions. This uses separately billed API usage. A server-side OPENAI_API_KEY secret overrides the panel setting. Removing the stored key returns drafts to Cloudflare. Spoken questions use the existing Cloudflare transcription and voice path.
- Open [the website editor](https://www.cerevik.com/admin?connect=github#agent) as Alvin. While signed in to GitHub as dangerous83, click **Connect GitHub**, then **Continue to GitHub**. Create the private GitHub App, then install it on **Only select repositories → CEREVIK**. The registration link is valid for ten minutes and bound to the signed-in session. Check connection if interrupted after registration. A GitHub preview stays available for approval if the session and main commit still match. Refresh a draft made from the deployed site by discarding it and asking again. No credentials from a ChatGPT conversation are reused.
- Keep D1 access restricted. The private app key and any panel-saved OpenAI key are in analytics_meta in D1, as is the existing voice key. To revoke the GitHub integration, uninstall it under GitHub Settings → Applications. To re-register after deletion, remove the agent:github entry from D1. No team role grants access to these endpoints.

## Publishing

The app requests short-lived installation tokens scoped to the CEREVIK repository ID, read for drafts and write only for approved edits. No prompt can supply a file name, command, credential or approval. The selected page comes from server/catalogue.mjs. There are no edits to legal, admin, source code or access settings. Only plain text in recognised fields is editable. The preview lasts 30 minutes and belongs to the session. Only the newest draft is kept. A changed main branch requires a new draft.

A single fast-forward commit writes the selected HTML, matching social and WebPage metadata, sitemap dates and src/site-edits.json. That file holds the original and approved text for tools/build.mjs. A conflicting template change stops the build for review. Reconcile that field or move the approved wording into the template and remove its override. The full build regenerates derivatives such as internal search. The last 15 publications appear in D1 history. GitHub keeps the complete commit history. Undo checks for newer changes to each field and needs fresh approval.

Run node tools/check-ceo-agent.mjs with Node 24. This uses an in-memory database, test accounts, and mock GitHub and AI responses.
