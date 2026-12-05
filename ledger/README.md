# SH Daily Accounts

Extract all files together and open index.html in a current desktop Chrome or Edge browser. No installation, internet connection or build is needed. To retain an existing ledger, close older copies in every tab, use the same browser profile and replace the app at the same folder path. File-URL storage behavior varies by browser. A different folder, device, private window or profile may have separate storage. Use JSON backups to move between them. For shared-origin testing you can also serve the folder on localhost.

## Android and Windows apps

Download the Android APK or the portable Windows x64 EXE from the repository's Releases page. Android requires an up-to-date Android System WebView. The APK is debug-signed, and the EXE is unsigned. If a later APK uses a different signing key, save a JSON backup before uninstalling the current app. Keep that backup outside the app.

The apps store their ledgers separately from the browser and from each other. Export a JSON backup in the app or browser that currently holds your records, then restore it in the other app after creating a PIN.

Build Windows with Node.js 24 using `npm install` and `npm run build:windows`. The EXE is in `dist/`. Build Android with JDK 17, Gradle 8.9 and Android SDK 35 using `gradle -p android assembleDebug`. The APK is in `android/build/outputs/apk/debug/`.

## Entries and reports

Create a 4?6 digit PIN on first use. Existing records use the previous localStorage key and are read automatically. Older JCB entries count as paid, old salary descriptions supply worker names, and uncategorized expenses appear under Other.

Enter a rate in LKR. JCB jobs use up to 24 hours per entry and salaries use up to one day per entry, both to two decimals. Amounts are rounded to whole cents. Salary entries can use an existing worker or add a name. Expense entries can add categories. Choose Pending for unpaid JCB work. Marking it paid credits its original job date. Income and cash balance exclude pending jobs.

Day, Monday?Sunday week and calendar month use the reference date. Custom includes both endpoints. Reference date and entry date can differ. Search filters the entry list by description. Summary cards, breakdowns and Excel exports use the date range independently of search. The worker report groups the selected entries by worker and calendar month.

Edit updates the same record. Remove offers Undo for about eight seconds. Writes read the latest stored ledger inside a browser Web Lock. Conflicting edits to the same entry must be reopened. Use the current app in all tabs.

## Backup and recovery

Click Backup (JSON), then keep the downloaded file somewhere safe. The footer records when a backup download was requested. Check your Downloads folder. An older-than-seven-day backup prompts a reminder. Restore accepts a validated ledger backup and asks before replacing entries, workers and categories. JSON backups contain personal financial data in readable text. They exclude the PIN. Excel files are reports; use JSON for restoration.

If the ledger is damaged, the recovery panel offers a downloadable copy of the raw data. Start fresh preserves the broken text under sh-daily-ledger-v1-damaged in localStorage. Restore can replace the damaged ledger with a valid backup. If browser storage is full, download the damaged copy before freeing space.

## PIN limitations

The PIN gates the interface. A salted PBKDF2-SHA-256 hash is stored on this browser profile. Lock closes this tab's ledger. Change PIN requires the current PIN and locks the open tabs. Opening or refreshing a tab requires the PIN again. The ledger, JSON and Excel files are unencrypted. Someone with access to browser storage can read the records or reset the PIN. Clearing browser data can erase the ledger; keep a separate backup.

## Quick test checklist

- Two tabs: unlock the same ledger in both. Add a job in A and an expense in B. Verify both remain in both tabs. Edit the same row in both tabs; the second save should report a conflict.
- Backup/restore: save a JSON backup, remove a row, press Undo, then remove it again and restore the backup. Cancel one restore first. Try an invalid JSON file and verify records remain.
- PIN: lock and try an incorrect PIN, unlock, change the PIN, then refresh and unlock with the new PIN.
- Excel: enter a pending job of 2.5 hours at LKR 4,500, salary of half a day at LKR 3,000 and a diesel expense of LKR 500. Cash balance is initially LKR -2,000.00 and pending is LKR 11,250.00. Mark the job paid; balance becomes LKR 9,250.00. Export the selected range and Everything. Open both workbooks and check five sheets, their totals and the exporter name. Saving an entry should not download a file.

