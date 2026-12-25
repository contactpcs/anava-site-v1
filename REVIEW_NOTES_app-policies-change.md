# Review notes — branch `app-policies-change`

Changes made from `PRIVACY_TEAM_MAIL.md` (incl. the 20 Dec 2026 Ask ANAVA addendum).
Nothing existing in the website policies was removed or weakened. Sections were added,
renumbered and cross-referenced.

## Open items — need a decision before this branch is merged / goes live

### 1. Ask ANAVA chat retention period — STILL NOT PUBLISHED
Mohan Rao Appikatla's review (25 Dec 2026) set the period at **5 years**, not the 12 months
in the original database design — but asked us to hold it until **Jashwant confirms the
server deletion job is live**. As at 25 Dec 2026 that confirmation has not come, so nothing
is published.

**To publish once Jashwant confirms** — add to section 12 (`#retention`) in
`privacy-policy.html`, in the `<ul>`:

```html
<li><strong>Ask ANAVA chat</strong> &mdash; retained for <strong>5 years</strong> from the date of each message, or until you delete your account, whichever is earlier, and then deleted.</li>
```

### 2. "Chat is deleted with your account" — STILL NOT PUBLISHED
Same hold as item 1: Mohan asked for "your Ask ANAVA chat" to be added to the deleted list
in section 13 and in the Delete page table, but only **once Jashwant confirms the deletion
job is live**. Not published as at 25 Dec 2026.

Note that section 13 and the deletion page list profile, sign-in, contact details and
uploaded files as deleted — chat is deliberately absent, so the pages do not overclaim.

**To publish once Jashwant confirms** — in `privacy-policy.html` section 13, change the
"Deleted or anonymised" line to end `...uploaded files and your Ask ANAVA chat.`; and in
`delete-account.html` section 4 table, first row, append to the "What happens" cell:

```
 This includes your Ask ANAVA chat history, which is deleted with your account.
```

**Also restore at the same time** — the closing sentence of section 5, which referenced
these: `...under our control, and is governed by section 12 (retention) and section 13
(account deletion).` Mohan asked for that reference to come out while the two lines are
on hold, so section 5 currently ends at "under our control."

### 3. privacy@anavaclinics.com — CONFIRMED (closed)
Mohan confirmed on 25 Dec 2026 that `privacy@anavaclinics.com` is a monitored mailbox.
No further action; the pages route deletion requests there and describe it as monitored.

### 4. Ask ANAVA availability in the web app — CONFIRMED (closed)
Mohan asked us to restrict the wording to "the mobile app" unless availability in the web
app was confirmed. Confirmed on 25 Dec 2026, so section 5 keeps "available in both the web
app and the mobile app".

## Content decisions worth a second look

- **Retention 7y / 8y** — section 12 previously said clinical records were kept "for the
  period required by applicable medical record-keeping requirements". It now states
  7 years from last clinical contact, and 8 years for billing, matching the deletion
  section. Please confirm these are the periods legal intends to commit to publicly.
- **Date** — "Last updated / Effective" set to **21 December 2026** on both pages. Change
  if the branch goes live on a different date.
- **Section numbering changed.** Old s3–s15 are now s6–s19. Anchor IDs are unchanged, so
  existing deep links (`#grievance`, `#retention`, …) still work, but anything that cites
  the policy *by section number* (app copy, consent screens, other contracts) needs updating.
- **Ask ANAVA** is presented as not giving health advice and as not readable by the clinic
  team, and users are told not to type health details into it. Confirm this matches what
  the app actually does, including the in-app disclaimer wording.

## Files changed

- `privacy-policy.html` — scope, new s3/s4/s5, s9.1 third-party services, s12 retention,
  new s13 deletion, renumbering, metadata, date.
- `delete-account.html` — **new page**, Play-Store-facing account deletion process.
- Footer "Delete Account" link added to all 13 site pages + the new page.
- `sitemap.xml` — new URL, refreshed lastmod.
- `firebase.json` — `/delete-account`, `/privacy-policy`, `/account-deletion` clean URLs.

## URLs once deployed

- Privacy policy: `https://anavaclinics.com/privacy-policy.html` (also `/privacy-policy`)
- Account deletion: `https://anavaclinics.com/delete-account.html` (also `/delete-account`,
  `/account-deletion`) — this is the URL to give Google Play as the account deletion link.
