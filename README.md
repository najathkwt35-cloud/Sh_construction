# SH Constructions

SH Constructions provides JCB hire, brick supply and concrete block work in Kinniya, Sri Lanka. This repository contains the customer enquiry website and **SH Daily Accounts**, the company's offline ledger for equipment hire, wages and expenses.

| If you want to… | Start here |
| --- | --- |
| Preview the customer website | Open the repository's `index.html` in a browser. |
| Install Daily Accounts | [Download the Android APK or Windows x64 executable](https://github.com/najathkwt35-cloud/Sh_construction/releases/latest). |
| Record a job, export a report or move a ledger | Read the [Daily Accounts guide](ledger/README.md). |
| Review a native build | Open the [app build workflow](.github/workflows/ledger-apps.yml). |

## Customer website

The single-page site introduces the company's services, displays equipment photographs and provides links to WhatsApp, Facebook, Instagram, TikTok and Google Maps. The site runs directly from HTML, CSS and JavaScript.

### Project enquiries

The contact form collects the visitor's name, email address and project details. **Continue on WhatsApp** opens a draft addressed to **+94 75 470 9085**. The visitor reviews the draft and sends it in WhatsApp.

To change the WhatsApp number, update both the visible number and the `wa.me` link in the contact section of `index.html`. The form uses that link for its destination. For email delivery, set the form's `data-form-token` to the public FormSubmit identifier for the verified business inbox. Keep the recipient address and private credentials out of the repository. After configuring email delivery, submit a test from the published site and confirm receipt.

### Preview and publish

Open `index.html` locally to review the text, images and navigation. To preview both the website and the browser ledger from one local address, run the following command from the repository root with Python 3 installed.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open `http://127.0.0.1:8000/` for the website or `http://127.0.0.1:8000/ledger/` for Daily Accounts. Use the same address and browser profile when returning to a test ledger.

For GitHub Pages, select **Settings → Pages → Deploy from a branch**, then choose **main** and **/(root)**. After publishing, check the three navigation links on a phone and confirm that an enquiry opens the expected destination.

## Repository guide

| Path | Purpose |
| --- | --- |
| `index.html`, `style.css`, `site.js` | Public website content, responsive layout, navigation and enquiry handling |
| `assets/` | Website branding and equipment photography |
| `ledger/` | Browser ledger, reports, local storage and offline Excel export |
| `ledger/android/` | Android WebView application and Gradle build configuration |
| `ledger/desktop.cjs`, `ledger/package.json` | Windows Electron application and portable packaging configuration |
| `.github/workflows/ledger-apps.yml` | Android and Windows builds and release publication |

## App releases

The app workflow runs for pushes that change files under `ledger/` or the workflow itself. It also supports manual runs. After both platform builds succeed on `main`, the release job publishes the APK and EXE together under a tag tied to the source commit. Open **Assets** on the release page to download either package.

Accounting records stay in the browser profile or app installation where they were entered. A new release distributes the application code. To transfer records, use **Backup (JSON)** and **Restore** as described in the [ledger guide](ledger/README.md).
