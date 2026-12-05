# SH Daily Accounts

SH Daily Accounts is the offline ledger for SH Constructions. Use it to record JCB jobs by the hour, track customer payments, record worker wages and see how much cash is left after expenses. All amounts are in Sri Lankan rupees (LKR).

## Open the app

[Download the latest Android and Windows release](https://github.com/najathkwt35-cloud/Sh_construction/releases/latest). Expand **Assets** and choose the file for your device.

| Platform | Getting started |
| --- | --- |
| Android | On Android 8.0 or later, install `SH-Daily-Accounts-Android.apk` and open **SH Daily Accounts**. Use an up-to-date Android System WebView. |
| Windows x64 | Download and run `SH-Daily-Accounts-Windows-x64.exe`. The app is portable. |
| Browser | Extract the project files together and open the ledger's `index.html` in Chrome or Edge. In a full repository download, open `ledger/index.html`. |

Create a **PIN of 4 to 6 digits** the first time you open the app. Each installation keeps its own ledger. To move existing records, select **Backup (JSON)** on the old device, transfer the file, then select **Restore** on the new device. For browser updates, use the same browser profile and folder path.

## Record a day's work

Choose the **Entry date**, select a type, fill in the details and click **Add entry**.

| Type | What to enter |
| --- | --- |
| JCB work | Enter the hourly rate and hours worked, up to 24 per entry. Add the customer, machine and site if known. Choose **Paid** or **Pending**. |
| Other income | Enter a description and the amount received, such as a brick sale. |
| Salary | Pick a worker or add a name. Enter the daily rate and the fraction of a day worked. Use `0.5` for a half day or `1` for a full day. |
| Expense | Enter the amount and choose a category such as Diesel or Repairs. You can also add a category. |

For example, **2.5 hours at LKR 4,500.00** gives a job total of **LKR 11,250.00**. Choose **Pending** if the customer still owes that amount. When they pay, use **Mark paid** on the original job. The ledger credits the original job date. Adding another income entry for that payment would count it twice.

Use **Edit** to correct an entry. After **Remove**, you have about eight seconds to choose **Undo**. If another browser tab has changed the same entry, reopen the updated row before editing it again.

## Read reports and export Excel

**Cash balance = received income − salaries − expenses.** The pending payments list shows outstanding JCB charges. The worker report groups salary payments by worker and month, and the expense report groups spending by category.

Choose **Day**, **Week** or **Month** around the reference date, or choose **Custom** and enter both dates. Weeks run Monday through Sunday. The description search narrows the entries list. Report totals and exports still cover the full selected period.

Choose **Selected date range** or **Everything**, then click **Download Excel**. The workbook includes Daily Summary, Entries, Monthly Summary, Workers and Pending Payments, each with a total row. The workbook downloads only when you select **Download Excel**.

## Back up, restore and lock

- **Back up.** Click **Backup (JSON)** and check that the downloaded file exists. Keep a copy outside the app. The footer shows when the last backup was requested and reminds you after seven days.
- **Restore.** Select a JSON backup, review the entry count and confirm. This replaces the current entries, workers and categories. Back up the current ledger first if you need both copies.
- **Recover damaged data.** Download the damaged copy from the recovery panel. Then restore a valid JSON backup or choose **Start fresh**.
- **Lock.** Click **Lock** before handing over the device. **Change PIN** requires your current PIN. The app stores a salted PIN hash. The ledger and exported files are unencrypted, so keep them on a device you trust.

The Android APK is debug-signed and the Windows executable is unsigned. If Android requires you to uninstall an older build before updating, make a JSON backup **before uninstalling**. A different browser profile, clearing browser data or removing the app can also make existing records unavailable.

## Build from source

The browser version runs directly from the HTML, CSS and JavaScript files. For native builds, run the following commands from the `ledger` directory.

| Target | Tools | Commands | Output |
| --- | --- | --- | --- |
| Windows | Node.js 24 on Windows | `npm install`, then `npm run build:windows` | `dist/SH-Daily-Accounts-Windows-x64.exe` |
| Android | JDK 17, Gradle 8.9, Android SDK 35 | `gradle -p android assembleDebug` | `android/build/outputs/apk/debug/` |

For the public website, repository layout and automated release process, see the [repository guide](../README.md).

## Quick checks

- **Two tabs:** Open the same browser ledger in both tabs. Add a job in one and an expense in the other. Both entries should appear in each tab.
- **Backup and restore:** Back up a test entry, remove it, then restore the JSON and confirm it returns.
- **PIN:** Lock the app, try an incorrect PIN, then unlock with the correct one.
- **Excel:** Record the example JCB job as pending, pay a worker LKR 1,500.00 and enter LKR 500.00 for diesel. Mark the job paid. With only those entries in the selected period, the cash balance should be **LKR 9,250.00** in both the app and the exported summary.
