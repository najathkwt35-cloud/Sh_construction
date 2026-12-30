# SH Daily Accounts — v2.0.0

**SH Daily Accounts** is the offline daily ledger for **SH Constructions**. Record JCB hourly jobs, track paid vs. pending customer invoices, log worker wages, monitor expenses with visual charts, and export multi-sheet Excel workbooks — all in Sri Lankan rupees (**LKR**).

---

## What's New in v2.0.0

- **Unified dark-gold industrial redesign** matching the SH Constructions website across Web, Windows, and Android.
- **Interactive PIN keypad & glowing dot indicators** on the lock/setup screen for fast touch input on Android (keyboard input remains fully supported).
- **Executive KPI cards** (`Cash balance`, `Received income`, `Salary`, `Expenses`, `Pending`) with icons, color accents, and tabular numerals.
- **Pure-SVG live charts** (100% offline, zero external libraries):
  - **Cashflow Overview** grouped daily bar chart with hover tooltips.
  - **Money Mix** donut chart with center total volume and percentage legend.
- **Quick Entry Type Tabs** (`JCB Work`, `Income`, `Salary`, `Expense`), compact 2-column form layout, and a receipt-style live calculation preview.
- **Color-coded entry cards** with Paid/Pending badges, category icons, and **ranked horizontal progress bars** for worker salaries and expense categories.
- **Dark native app window chrome** on both Windows (`backgroundColor: '#0f100e'`) and Android (`Theme.Material.NoActionBar` with matching `#0F100E` status/navigation bars).
- **Clean typography fixes** replacing legacy `?` separator glyphs with proper `–`, `·`, `×`, and `→` characters.

---

## Download & Open

[Download the latest Android and Windows release](https://github.com/najathkwt35-cloud/Sh_construction/releases/latest). Expand **Assets** and choose your platform:

| Platform | Getting started |
| --- | --- |
| **Android** | On Android 8.0 or later, install `SH-Daily-Accounts-Android.apk` and open **SH Daily Accounts**. Use an up-to-date Android System WebView. |
| **Windows x64** | Download and run `SH-Daily-Accounts-Windows-x64.exe` (portable executable). |
| **Browser** | Open `ledger/index.html` in Chrome or Edge (or visit `/ledger/` on the hosted site). |

Create a **PIN of 4 to 6 digits** the first time you open the app. Each installation stores its own local ledger. To move existing records (including when upgrading from v1.0.0), use **Backup (JSON)** on the old installation and **Restore** on the new one.

---

## Record a Day's Work

Choose the **Entry date**, tap an **Entry Type tab** (`JCB Work`, `Income`, `Salary`, or `Expense`), fill in the details, check the live **Calculated total** receipt card, and click **Add entry**.

| Type | What to enter |
| --- | --- |
| **JCB Work** | Hourly rate and hours worked (up to 24 h per entry). Optionally add customer, machine, and site. Choose **Paid** or **Pending**. |
| **Other Income** | Description and amount received (e.g., brick supply, concrete block work). |
| **Salary** | Pick or add a worker name, enter daily rate and fraction of a day (`0.5` half day, `1` full day). |
| **Expense** | Amount and category (e.g., Diesel, Repairs, Spare parts). You can add custom categories anytime. |

Example: **2.5 h × LKR 4,500.00 = LKR 11,250.00**. Choose **Pending** if the customer still owes that amount. When they pay, click **Mark paid** on the original row — it credits the original job date without double-counting.

Use **Edit** to update an entry, or **Remove** (with an 8-second **Undo** banner).

---

## Charts, Reports & Excel Export

**Cash balance = received income − salaries − expenses.**

- **Period filters:** `Day`, `Week` (Monday–Sunday), `Month`, or `Custom` date range.
- **Live charts:** **Cashflow Overview** tracks daily Income, Salary, and Expenses; **Money Mix** shows percentage shares of received, spent, and pending amounts.
- **Breakdowns:** Ranked bar lists show **Salary by worker & month** and **Expenses by category**.
- **Search:** Filters the **Entries** list while keeping report totals and exports covering the full selected period.
- **Excel workbook (`.xlsx`):** Choose **Selected date range** or **Everything**, then click **Download Excel** to generate 5 sheets offline: `Daily Summary`, `Entries`, `Monthly Summary`, `Workers`, and `Pending Payments`.

---

## Back Up, Restore & Security

- **Back up:** Click **Backup (JSON)** and store the file safely outside the app. The footer warns after 7 days without a backup.
- **Restore:** Select a JSON backup, confirm the entry count, and restore. This replaces current entries, workers, and categories.
- **Recovery:** If storage data becomes unreadable, download the damaged copy from the recovery card, then restore a valid backup or start fresh.
- **PIN Lock:** Click **Lock** before handing over the device. Use **Change PIN** anytime (requires current PIN). The app stores a salted PBKDF2-SHA256 PIN hash. Note that ledger records and exported files themselves are unencrypted.

> The Android APK is debug-signed and the Windows executable is unsigned. Always export a **JSON backup** before uninstalling an older build or switching signing keys.

---

## Build from Source

Run these commands from the `ledger/` directory:

| Target | Tools | Commands | Output |
| --- | --- | --- | --- |
| **Windows** | Node.js 24 on Windows | `npm install`, then `npm run build:windows` | `dist/SH-Daily-Accounts-Windows-x64.exe` |
| **Android** | JDK 17, Gradle 8.9, Android SDK 35 | `gradle -p android assembleDebug` | `android/build/outputs/apk/debug/` |

Both `desktop.cjs`, `package.json`, `android/build.gradle`, and `LedgerActivity.java` serve the same 7 self-contained files (`index.html`, `style.css`, `mark.webp`, `store.js`, `reports.js`, `workbook.js`, `app.js`).

For the public website and automated release workflow, see the [repository guide](../README.md).
