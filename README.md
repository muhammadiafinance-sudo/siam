# Sunnah — Owner's Guide

Remittance & Sunnah ledger. One app that runs in three places from the **same code**:

| Where | Link |
|---|---|
| Website / iPhone (Add to Home Screen) | https://muhammadiafinance-sudo.github.io/siam/ |
| Android APK (always the latest build) | https://github.com/muhammadiafinance-sudo/siam/releases/download/apk/Sunnah.apk |
| Source code | https://github.com/muhammadiafinance-sudo/siam (branch `ccr-95992d41-q53y58`) |

---

## 1. What is in this folder

| File / folder | What it is |
|---|---|
| `index.html` | **The whole app** — screens, styles and logic in one file. Almost every change happens here. |
| `firebase-config.js` | Your Firebase project settings (login + online sync). |
| `firestore.rules` | Security rules for the online database (each login sees only its own data). |
| `manifest.webmanifest`, `sw.js`, `icons/` | Makes the website installable and work offline. |
| `version.txt` | Version name shown in the app (e.g. `1.3`). |
| `capacitor.config.json` | Android app name and ID (`com.siam.remittancetracker`). |
| `assets/` | Source images for the Android icon and splash screen. |
| `android-signing/debug.keystore` | **The key that signs the APK.** Keep it forever (see §6). |
| `.github/workflows/android-apk.yml` | GitHub builds the APK automatically on every push. |
| `vendor/firebase.js`, `vendor/pdf.js` | Bundled libraries (login/sync and PDF), so the app works without internet libraries. |
| `src/` | Sources used to rebuild the two `vendor/` files. |
| `scripts/build-www.js` | Copies the web files into `www/` for the Android build. |
| `package.json`, `package-lock.json` | Tool versions for the Android build. |

Not included (made automatically when building): `node_modules/`, `android/`, `www/`.

---

## 2. How the app works (short)

- **Data** is saved on the device (browser storage) **and**, when signed in, in Firebase (one document per login: `users/{uid}`).
  Devices merge entry by entry, so nothing is lost when two phones are used.
- **Entries**: Remittance In (+ incentive), Fund Receive, Cash Withdrawal, Account-to-Account transfer,
  Pay Sunnah (Cash / Bank / Mobile Banking / My Cross / Other), Added to Sunnah.
- **Sunnah balance** = remittance + incentive + fund receive (unless "Don't add to Sunnah" is ticked) + manual add
  − payments to Sunnah − My Cross.
- **Statements, Monthly Report, Full-history Report** are built as PDF inside the app.
- **PIN lock**, balances hidden until tapped, backup / restore (Settings).

---

## 3. Making a change (the easy way — GitHub website only)

1. Open https://github.com/muhammadiafinance-sudo/siam and switch to branch **`ccr-95992d41-q53y58`**.
2. Open `index.html` → pencil icon → edit → **Commit changes**.
3. Automatically, within ~3 minutes:
   - the **website** updates,
   - GitHub builds a **new APK** (Actions tab → "Build Android APK"),
   - phones show **"Update available"** and update from inside the app.

Tip: after changing files the website caches (`index.html`, `vendor/*`), raise the number in `sw.js`
(`const VERSION = 'rt-v46'` → `'rt-v47'`) so installed websites pick up the change quickly.

### Change the version name
Edit `version.txt` (e.g. `1.4`). The **build number** (1, 2, 3 …) goes up by itself with every push.

---

## 4. Working on your computer (optional)

Requirements: **Git**, **Node.js 22**.

```bash
git clone -b ccr-95992d41-q53y58 https://github.com/muhammadiafinance-sudo/siam.git
cd siam
npm ci                  # install tools (only needed for builds)
npx serve .             # open http://localhost:3000 to test the app
```
Simply double-clicking `index.html` also works for a quick look (login/offline need the served version).

Publish your change:
```bash
git add -A
git commit -m "Describe the change"
git push origin ccr-95992d41-q53y58
```

### Build the APK yourself (only if you don't want GitHub to do it)
Needs **JDK 21** and **Android SDK** (install Android Studio).
```bash
npm ci
npm run build:www
npx cap add android
npx capacitor-assets generate --android
npx cap sync android
# sign with the same key as always (see .github/workflows/android-apk.yml, step "Build APK")
cd android && ./gradlew assembleRelease
# APK: android/app/build/outputs/apk/release/app-release.apk
```

### Rebuild the bundled libraries (rarely needed)
```bash
npm run build:firebase   # -> vendor/firebase.js
npm run build:pdf        # -> vendor/pdf.js
```

---

## 5. Firebase (login + online data)

- Console: https://console.firebase.google.com/project/sunnah-b8440
- **Authentication → Users**: see / delete logins, reset passwords.
- **Firestore → Data → users**: one document per login (field `data` holds everything as JSON).
- **Firestore → Rules**: must match `firestore.rules` (only the owner of a login can read/write it).
- Free **Spark plan** — no card, no bill. One document can hold up to 1 MB (roughly 3,500–4,000 entries).
- To use a different Firebase project: create it (Email/Password sign-in + Firestore + the rules),
  then paste its web config into `firebase-config.js`.

---

## 6. ⚠️ The signing key — read this

`android-signing/debug.keystore` (password `android`, alias `androiddebugkey`) signs every APK.
Android only installs an update when the key is **the same** as the installed app.

- **Never delete or replace this file.** If it changes, every phone must uninstall the app and install again
  (local data on the phone is lost — online data stays).
- The build checks the APK's key fingerprint (`0c0c7117…dd13`) and stops if it does not match.
- This key is inside a **public** repository. Only install Sunnah from the links above. If you want, make the
  repository **private** (Settings → General → Danger Zone → Change visibility); note that the free website
  (GitHub Pages) then needs a paid GitHub plan.

---

## 7. Your data — keep it safe

- **Settings → Backup → Download** saves everything as a `.json` file (keep it in Google Drive).
  **Restore** reads it back.
- **Monthly Report → All data (full history)** gives a complete PDF record of every account and entry.
- Uninstalling the app deletes the phone's copy; sign in again to get the online copy back.

---

## 8. Troubleshooting

| Problem | Fix |
|---|---|
| "App not installed" on update | The installed app has a different key → uninstall once, install from the APK link (save data first). |
| Play Protect "harmful app" | Tap **More details → Install anyway** (normal for apps outside Play Store). |
| "Could not check for updates" | The app reads `latest.json` next to the APK; try again later or install from the APK link. |
| Website shows 404 | Repo **Settings → Pages**: Deploy from branch `ccr-95992d41-q53y58`, folder `/ (root)`. |
| Website shows an old version | Refresh; if installed to Home Screen, close and reopen. Raise the `sw.js` VERSION after changes. |
| APK build failed | GitHub → **Actions** → open the red run → read the failed step. Re-run with "Re-run jobs". |
| Login problems | Firebase console → Authentication: check the user exists; use **Forgot password** in the app. |

---

## 9. Publishing on Google Play (optional)

One-time Google Play developer fee (USD 25). You would need: a release key kept **private** (not in the repo),
an `.aab` build (`./gradlew bundleRelease`), a privacy policy page and store screenshots.
