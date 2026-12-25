# anava-site-v1

The Anava Clinics website: static HTML, CSS and JavaScript, hosted on Firebase Hosting. There is no build step.

## Run locally

You need [Node.js](https://nodejs.org/) 18 or newer. The project has no npm dependencies, so you can skip `npm install`.

```bash
git clone https://github.com/contactpcs/anava-site-v1.git
cd anava-site-v1
npm run dev
```

Open <http://localhost:5000>. Press `Ctrl+C` to stop the server.

To use another port:

```bash
npm run dev -- 8080
```

After editing a file, refresh the browser. There is no automatic reload.

Open the site through the server, not by double-clicking an HTML file, so that routes such as `/summit` work.

### Preview with the Firebase CLI (optional)

`npm run dev` needs no Firebase account. To preview with Firebase's own local server instead:

```bash
npm install -g firebase-tools
firebase login
npm run serve
```

## Project layout

| Path | Contents |
| --- | --- |
| `*.html` | The site's pages (`index.html` is the home page) |
| `css/`, `js/`, `assets/` | Styles, scripts and media |
| `forms/` | Saved copy of the neuromodulation interest Google Form |
| `scripts/` | Local server, form tools and QR code generator |
| `qr/` | Generated summit QR codes (not deployed) |
| `firebase.json` | Hosting settings: redirects, rewrites, caching headers |

## Editing CSS or JavaScript

The live site tells browsers to cache CSS and JavaScript for a year. Pages link to these files with a version suffix, such as `css/styles.css?v=2220ceaa`. When you change one of these files, change its `?v=` value in every page that links to it, or returning visitors will keep the old copy.

## Neuromodulation interest form

`/neuromodulation-interest` is generated from a Google Form.

| Command | What it does |
| --- | --- |
| `npm run form:sync` | Fetches the live Google Form and updates `forms/` and the page |
| `npm run form:page` | Updates the page from the saved copy, without network access (use after editing the form's CSS or JavaScript) |
| `npm run form:paths` | Checks every branching path through the form. Submits nothing |
| `npm run form:test-submit` | Prints one test response without sending it |
| `npm run form:test-submit -- --send` | **Sends a real response** to the Google Form. Delete it from the linked Sheet afterwards |

Submitting the form in a local preview also sends a real response.

## Summit QR code

Needs Python 3 with the `qrcode` and `Pillow` packages:

```bash
pip install qrcode Pillow
python3 scripts/generate-summit-qr.py
```

## Deploy

This publishes your local folder, including uncommitted changes, to the live site (Firebase project `anavaclinics`):

```bash
firebase deploy --only hosting
```

If your login has expired, run `firebase login --reauth` first.
