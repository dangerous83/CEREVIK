# CEREVIK CRM — review-only first version

This is a development branch, not a migration of either WhatsApp number. No keys, credentials,
production messages, marketing templates, ad settings or payment setup are part of this change.
Existing WhatsApp AI assistant is untouched. All new CRM access is separate from general admin permissions.
The CEO explicitly grants CRM access to each sales team member in Sales → CEREVIK CRM → Access.

## What this version includes
- Private CRM page with overview, shared inbox, searchable leads, companies/contacts, deal pipeline,
  quotation-stage records, dated follow-ups, reports, manual leads, and internal notes.
- Two distinct business lines (Philippines / UAE). For new customer-initiated text messages, official Meta
  webhook stores each message once, associates it with a line-specific lead, and records ad source when
  Meta provides the referral. Non-text attachments are marked unavailable; nothing is downloaded.
- Signed-in authorized users get a badge and an in-panel alert while the admin is open; no blanket
  phone notifications, email or public analytics. Each user has an independent read checkpoint.
- One atomic claim, CEO assignment/revocation, staff ownership validation, CRM-specific audit.
- Replies are explicit staff actions using the selected business line, only within the official 24h
  customer service window; STOP is honored, START clears opt-out. Requests have unique IDs,
  no automatic retries; uncertain delivery blocks further CRM replies to that chat until CEO reconciliation.
- Default maximum 900 CRM service-reply attempts per line per UTC calendar month, configurable downwards.
  This is a safety cap for this CRM only, not a guarantee about Meta charges or quotas. Other app/API
  traffic and Meta's account timezone may differ. No chargeable template sending is implemented.

## Activation checklist (separate CEO approval)
1. Confirm both numbers are CEREVIK business-only lines, not personal or mixed. This v1 stores **new**
   inbound one-to-one messages on a configured line, not history or contacts. Do not connect a mixed line.
   Confirm written company privacy/data handling and team access before capture. The existing WhatsApp Business
   app may be kept only if Meta's coexistence onboarding is supported for that account and official partner
   route. Never deregister or migrate a current number without specific CEO approval. If the existing
   app requires coexistence support, verify provider/account suitability, costs and echo behavior first;
   this v1 accepts direct Meta messages webhooks only and does not capture app-sent message echoes.
2. Read Meta setup and current prices:
   https://developers.facebook.com/documentation/business-messaging/whatsapp/overview/
   https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing/
   Verify WABA ownership, app/business approval, messaging permissions, official phone-number ID for each,
   and current billing. Both may use the same app but require different phone IDs. Never copy tokens to chat,
   public code, browser storage or client-side JavaScript.
3. In a controlled environment, provide server-side secrets named CRM_META_APP_SECRET,
   CRM_META_VERIFY_TOKEN, CRM_UAE_PHONE_ID, CRM_UAE_WABA_ID, CRM_UAE_TOKEN, CRM_PH_PHONE_ID,
   CRM_PH_WABA_ID, CRM_PH_TOKEN. Keep CRM_WHATSAPP_ENABLE absent until all safety/approval conditions
   are met. CRM_REPLY_CAP may be set to a stricter lower cap; 0 prevents sending.
4. Official callback URL is https://www.cerevik.com/api/crm-whatsapp (GET verification, POST HMAC).
   Subscribe only to messages, not history. Authentication and signature must be tested using
   Meta's official test number and an isolated database before enabling a live account.
   Production branch previews cannot use the production webhook/DB. Do not submit fake live enquiries.
5. CEO selects only authorized business sales colleagues and reviews the privacy notice. Test that a
   non-authorized session receives 403 and grant/revoke do not alter other rights. Verify live routing with
   **real** customer enquiry or explicitly authorized controlled test on a separate Meta test number.
6. Both numbers remain disconnected by default. No sending from a closed customer service window,
   no templates, unsolicited outreach or bulk messaging.

## The Philippine number that stays in the WhatsApp Business app (switched off)
Prepared on 2 January 2027 for the owner's own number, which also holds private chats. Meta allows this only through an
official partner; Kapso forwards Meta's own messages. Kapso takes **one** address per number, so everything arrives at
`/api/whatsapp` (server/whatsapp.mjs, signature checked there) and is handed to the CRM and to the AI agent, each with its own switch.
- **Connection:** the CEO pastes one thing, the Kapso API key, in *Settings, WhatsApp agent, Your current number*. The number, the webhook
  and its secret are then set through Kapso's API; only a number that stays in the phone app is accepted.
  No Cloudflare values are needed. `CRM_PH_*` for a direct line still works and wins over it.
- **Three locks:** the saved connection, `SITE.crmPhilippines` in `src/site.mjs` (it also shows the privacy paragraph, so only after the CEO
  approved it) and the CEO's switch *Save new clients in the CRM*. The switch reads his contacts and chats at Kapso first and refuses without them.
- **Private chats stay out:** contacts, older chats, people he wrote to first and hidden numbers are never stored. Somebody else is a lead, day and
  night, and stays one. Only a scrambled form of known numbers is kept (`wa_known`). If a friend with an unknown number slips in, *This is private,
  remove it* (CEO) deletes the lead for good and keeps that person out.
- **Limits:** a person he wrote to first is not captured when they answer; add such a lead by hand. Clients who write while the switch is off count as
  known later. Older chats with unsaved numbers are only known if he shared his chat history with Kapso, so save those contacts first.
- **Replies from the phone app** show under the lead as *Phone app* and do not count toward the reply cap. Answers of the AI agent show as *AI assistant*.
  After a reply from the CRM or the phone the agent stays out of that chat.
- Checks: `node tools/check-crm-philippines.mjs` (invented data only).

## Future work, not represented as finished
File/media inbox with secure retrieval, WhatsApp app echo synchronization if officially eligible,
true separate company/contact records and richer relationship histories, PDF quotation generation,
email channel, reminders/push notifications when admin is closed, deletion/retention controls,
advanced forecasts and staff reporting. Until the privacy/retention controls are approved, do not enable the live line.

## Proposed privacy wording (not published; review before activation)
EN: When you contact CEREVIK using our business WhatsApp numbers, your new messages and contact details
may be stored in our private sales workspace so authorized sales staff can answer your enquiry, follow it
up, and keep a record of our business communications. You may request access to or deletion of your
information by contacting us using the details on this site. WhatsApp messages are handled through Meta's
official business messaging platform. We do not use the workspace to import your private conversation history.

AR: عندما تتواصل مع CEREVIK عبر أرقام واتساب المخصصة للأعمال، قد تُحفظ رسائلك الجديدة وبيانات الاتصال الخاصة بك
في مساحة المبيعات الخاصة بنا، كي يتمكن موظفو المبيعات المخولون من الرد على استفسارك ومتابعته والاحتفاظ بسجل
لمراسلاتنا التجارية. يمكنك طلب الوصول إلى معلوماتك أو حذفها عبر التواصل معنا باستخدام بيانات الاتصال الموجودة
في هذا الموقع. تُعالَج رسائل واتساب باستخدام منصة المراسلة التجارية الرسمية من Meta. ولا نستخدم مساحة العمل
لاستيراد سجل محادثاتك الخاصة.

The CEO must confirm actual data retention, access/deletion workflow and business-only scope before any live ingestion.
