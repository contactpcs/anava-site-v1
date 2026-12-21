# Review notes — branch `app-policies-change`

Changes made from `PRIVACY_TEAM_MAIL.md` (incl. the 20 Dec 2026 Ask ANAVA addendum).
Nothing existing in the website policies was removed or weakened. Sections were added,
renumbered and cross-referenced.

## Open items — need a decision before this branch is merged / goes live

### 1. Ask ANAVA chat retention period — NOT PUBLISHED
The brief said: *"Retention: please confirm the period with the tech team before writing
one in. The database design says 12 months but no job deletes chats yet."*

No retention period for Ask ANAVA chat is currently stated on the site. Publishing
"12 months" while nothing actually deletes chats would be a statement we cannot stand behind.

**To publish once confirmed** — add to section 12 (`#retention`) in `privacy-policy.html`,
in the `<ul>`:

```html
<li><strong>Ask ANAVA chat</strong> &mdash; retained for <strong>12 months</strong>, then deleted.</li>
```

### 2. "Chat is deleted with your account" — NOT PUBLISHED
The brief said: *"Only publish this line once the tech team confirms the deletion job
covers chat. Today it does not."*

This line is **not** on either page. Note that section 13 of the Privacy Policy and the
deletion page both say uploaded files, profile, sign-in and contact details are deleted —
chat is deliberately not listed among them.

**To publish once confirmed** — in `delete-account.html`, section 4 table, first row,
append to the "What happens" cell:

```
 This includes your Ask ANAVA chat history, which is deleted with your account.
```

and add to section 13 of `privacy-policy.html` after the "Deleted or anonymised" line:

```html
<p>When your account is deleted, your Ask ANAVA chat is deleted with it.</p>
```

### 3. privacy@anavaclinics.com must be monitored — CONFIRM BEFORE LAUNCH
The brief asked us to confirm this. The pages now route **account deletion requests** to
`privacy@anavaclinics.com`, and the deletion page states it is "a monitored mailbox".
Google Play will test this address. Please confirm the mailbox exists, is monitored, and
that someone is assigned to action deletion requests within the stated 90 days.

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
