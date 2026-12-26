# Homepage welcome — 26 December 2026

The opening previously hid the service description and navigation while waiting for a visitor to interact. Show a concise service description with direct contact and portfolio links during that waiting state.

- Use the existing advertising, AI film, branding and website services; add no new business claims.
- Keep the mint and evergreen palette and the existing animated studio.
- Show the welcome before the engine loads and while `logo-only` is active. The existing navigation takes over once the scene progresses. Keep a focused welcome visible until focus leaves it.
- Translate the text and link destinations for Arabic. Keep the existing single H1.
- Update the two checked-in homepages from the welcome template and update their stylesheet content hashes. All other generated homepage markup remains byte-for-byte identical.

Validation: both JavaScript source modules pass Node syntax checks; the homepage template renders; assertions verify the generated fragment, Arabic translations and destinations, single H1, stylesheet hash, and preservation of the remaining HTML.

Visual verification remains outstanding. The local Chromium launcher has no browser binary, and the connected browser cannot access the local preview without an environment bearer token. Review narrow screens, both themes, keyboard focus, and the transition into the existing animation in a working preview before production publication. No production deployment is included.
