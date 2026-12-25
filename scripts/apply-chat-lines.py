#!/usr/bin/env python3
"""
Publishes the three Ask ANAVA chat lines that are currently held back.

RUN THIS ONLY AFTER Jashwant confirms the server deletion job covering
Ask ANAVA chat is live, and that the retention period below is enforced.

    python scripts/apply-chat-lines.py          # apply
    python scripts/apply-chat-lines.py --check  # show what would change

Then:  git add -A && git commit && npx firebase deploy --only hosting

If the agreed retention period is not 5 years, change RETENTION below
before running.
"""
import io, sys

RETENTION = "5 years"   # <-- change here if the thread agrees a different period

CHECK = '--check' in sys.argv

EDITS = [
    # 1. Section 5 — restore the pointer to retention + deletion
    ('privacy-policy.html',
     'Your chat is stored in our own AWS environment, under our control.',
     'Your chat is stored in our own AWS environment, under our control, and is governed by '
     'section 12 (retention) and section 13 (account deletion).'),

    # 2. Section 12 — add the retention bullet
    ('privacy-policy.html',
     '            <li><strong>Consent and withdrawal records</strong>',
     '            <li><strong>Ask ANAVA chat</strong> &mdash; retained for <strong>' + RETENTION +
     '</strong> from the date of each message, or until you delete your account, whichever is '
     'earlier, and then deleted.</li>\n'
     '            <li><strong>Consent and withdrawal records</strong>'),

    # 3a. Section 13 — add chat to the deleted list
    ('privacy-policy.html',
     '<strong>Deleted or anonymised:</strong> your sign-in, profile, contact details and uploaded files.',
     '<strong>Deleted or anonymised:</strong> your sign-in, profile, contact details, uploaded files '
     'and your Ask ANAVA chat.'),

    # 3b. Delete Account page — same, in the table
    ('delete-account.html',
     'Removed from our live systems, or irreversibly anonymised so that it can no longer be linked to you.',
     'Removed from our live systems, or irreversibly anonymised so that it can no longer be linked to you. '
     'This includes your Ask ANAVA chat history, which is deleted with your account.'),
]

files = {}
for path, old, new in EDITS:
    if path not in files:
        files[path] = io.open(path, encoding='utf-8-sig').read()
    n = files[path].count(old)
    if n != 1:
        sys.exit('ERROR in %s: found %d matches (expected 1) for:\n  %s' % (path, n, old[:90]))
    files[path] = files[path].replace(old, new)
    print(('WOULD EDIT ' if CHECK else 'EDITED ') + path + ': ' + new[:70].strip() + '...')

if CHECK:
    print('\n--check: nothing written.')
else:
    for path, content in files.items():
        io.open(path, 'w', encoding='utf-8', newline='').write('﻿' + content)
    print('\nDone. Remember to bump the "Last updated" date on both pages,')
    print('then commit and deploy.')
