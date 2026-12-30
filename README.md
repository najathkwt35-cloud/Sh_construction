# SH Constructions — v2.0.0

<p align="center">
  <img src="assets/logo.webp" alt="SH Constructions" width="180">
</p>

<p align="center">
  <strong>JCB 3CX hire · Clay brick supply · Concrete block work · Home hardware · Broker services</strong><br>
  Kinniya · Trincomalee District, Sri Lanka
</p>

<p align="center">
  <a href="https://github.com/najathkwt35-cloud/Sh_construction/releases/latest"><strong>Download Latest App Release (Android APK &amp; Windows EXE)</strong></a> ·
  <a href="ledger/README.md"><strong>Daily Accounts Guide</strong></a> ·
  <a href=".github/workflows/ledger-apps.yml"><strong>Build Workflow</strong></a>
</p>

---

## What's New in v2.0.0

Version **2.0.0** introduces a full graphical redesign across the **public website** and **all SH Daily Accounts app platforms** (Browser, Windows Desktop, and Android), unified under a dark charcoal (`#0f100e`) and construction-gold (`#ffce38` / `#ffa129`) industrial design system.

### Customer Website (v2.0.0)
- **Architectural dark-grid aesthetic** with ambient amber glow, frosted sticky navigation, and diagonal hazard-stripe marquee accents.
- **Redesigned Hero showcase** featuring the real JCB 3CX yard photo framed with blueprint corner ticks, live dispatch indicator, and quick capability highlights.
- **Services Bento Grid** combining all 3 real JCB photographs (`loader.webp`, `earthworks.webp`, `bucket.webp`) with **two new bespoke visuals** (`assets/masonry.jpg` for brick supply & concrete block work, and `assets/hardware.jpg` for home hardware & site supplies).
- **3-step “From quote to site ready” workflow** with connecting gold progress line.
- **SH Daily Accounts showcase banner** with platform badges (Web, Windows EXE, Android APK) and a dashboard graphic preview linking directly to `ledger/`.
- **Upgraded Contact & Social panel** with framed brand emblem and branded cards for WhatsApp (`+94 75 470 9085`), Facebook, Instagram, TikTok, and Google Maps.

### SH Daily Accounts App (v2.0.0)
- **Bumped app version** to `2.0.0` (Android `versionCode 2`, `versionName '2.0.0'`; Windows `package.json` `2.0.0`).
- **Enhanced PIN Lock / Setup screen** with glowing shield ring, live 6-dot PIN indicators, and an on-screen tactile numeric keypad (while keeping hardware keyboard entry intact).
- **Executive KPI dashboard cards** with color-coded accents, icons, and tabular LKR numerals (`Cash balance`, `Received income`, `Salary`, `Expenses`, `Pending`).
- **Pure-SVG live data visualizations** (100% offline, zero external libraries):
  - **Cashflow Overview** grouped daily bar chart with hover tooltips.
  - **Money Mix** donut chart showing proportional shares and total volume.
- **Visual Entry Type Tabs** (`JCB Work`, `Income`, `Salary`, `Expense`) synced with the form, compact 2-column layout, and a receipt-style live calculation preview.
- **Color-coded ledger cards** with left accent bars, category SVG icons, `Paid` / `Pending` badges, ranked **horizontal progress bars** for worker salaries and expense categories, styled empty states, and an upgraded Excel export banner.
- **Fixed text separators** in `ledger/app.js` (replaced corrupted `?` glyphs with proper `–`, `·`, `×`, and `→`).
- **Dark native app chrome** for Windows Electron (`backgroundColor: '#0f100e'`, minimum dimensions, window title) and Android (`Theme.Material.NoActionBar`, matching `#0F100E` status/navigation bars and WebView background — no white startup flash).

> **Upgrading from v1.0.0:** Accounting records stay local inside the browser profile or app installation. Before replacing an installed Android or Windows build, always export a **Backup (JSON)** copy first so you can restore your data cleanly if needed.

---

## Quick Start

| If you want to… | Start here |
| --- | --- |
| Preview the customer website | Open `index.html` in a browser. |
| Install SH Daily Accounts v2.0.0 | [Download the Android APK or Windows x64 executable](https://github.com/najathkwt35-cloud/Sh_construction/releases/latest). |
| Record jobs, view charts & export Excel | Read the [Daily Accounts guide](ledger/README.md). |
| Inspect automated builds | Open [.github/workflows/ledger-apps.yml](.github/workflows/ledger-apps.yml). |

### Local preview

Run a local HTTP server from the repository root with Python 3 installed:

```sh
python -m http.server 8000 --bind 127.0.0.1
```

- Website: `http://127.0.0.1:8000/`
- Daily Accounts: `http://127.0.0.1:8000/ledger/`

Use the same address and browser profile whenever returning to a local ledger.

### Project enquiries

The contact form collects the visitor's name, email address, and project details. **Continue on WhatsApp** opens a pre-filled draft addressed to **+94 75 470 9085**.

To change the WhatsApp number, update both the visible text and the `wa.me` link in `index.html`. For direct email delivery instead, set `data-form-token` on `#enquiry` to the public FormSubmit identifier for the business inbox. Keep recipient addresses and private credentials out of the repository.

### Publishing to GitHub Pages

In **Settings → Pages → Deploy from a branch**, choose **main** and **/(root)**. After publishing, verify the navigation links and WhatsApp enquiry flow on mobile and desktop.

---

## Repository Layout

| Path | Purpose |
| --- | --- |
| `index.html`, `style.css`, `site.js` | Public website (v2.0.0 redesign), responsive bento layout, navigation scroll-spy, and enquiry handling |
| `assets/` | Brand mark/logo, real JCB photography (`loader.webp`, `earthworks.webp`, `bucket.webp`), and v2.0.0 service visuals (`masonry.jpg`, `hardware.jpg`) |
| `ledger/` | Offline Daily Accounts web app (v2.0.0) with live SVG charts, PIN keypad, local storage, and offline `.xlsx` export |
| `ledger/android/` | Android WebView app (`versionCode 2`, `versionName 2.0.0`), dark native theme, and Gradle build config |
| `ledger/desktop.cjs`, `ledger/package.json` | Windows Electron portable app (`2.0.0`) with dark startup chrome |
| `.github/workflows/ledger-apps.yml` | Automated Android APK & Windows EXE builds and GitHub Release publishing |

---

## Automated App Releases

Every push to `main` touching `ledger/**` or `.github/workflows/ledger-apps.yml` builds both the **Android APK** (`SH-Daily-Accounts-Android.apk`) and **Windows x64 executable** (`SH-Daily-Accounts-Windows-x64.exe`) and publishes them together under a GitHub Release tagged with the commit SHA.
