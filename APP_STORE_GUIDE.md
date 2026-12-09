# Publishing Japanese Tutor to the App Store

You do the steps marked **(you)** because they need your Apple and Codemagic sign-ins.
Allow about an hour for setup, plus Apple's review (usually 1–2 days).

Bundle ID used everywhere: **com.briggsww.japanesetutor**

---

## 1. Turn on the support and privacy pages (you, 2 minutes)
Apple needs a public Support URL and Privacy Policy URL. They live in this repo's `docs/` folder.

1. On GitHub, open this repository → **Settings** → **Pages**.
2. Source: **Deploy from a branch**. Branch: **main**, folder: **/docs**. Save.
3. After a minute, your pages are at
   `https://GITHUB_USERNAME.github.io/japanese-tutor-ios/` and `.../privacy.html`.

(GitHub Pages on a free account needs the repository to be **public**. The repo contains no secrets.)

## 2. Register the app with Apple (you, 10 minutes)
1. Go to developer.apple.com → **Certificates, Identifiers & Profiles** → **Identifiers** → **+**.
   Choose **App IDs** → **App**. Description: `Japanese Tutor`. Bundle ID: **Explicit** →
   `com.briggsww.japanesetutor`. No extra capabilities. Continue → Register.
2. Go to appstoreconnect.apple.com → **Apps** → **+** → **New App**.
   Platform iOS · Name: `Kana First: Learn Japanese` (see store/STORE_LISTING.md for backups if taken) ·
   Language English (U.S.) · Bundle ID: the one above · SKU: `japanese-tutor-ios` · Full access.
3. Still in App Store Connect: **Users and Access** → **Integrations** → **App Store Connect API**
   → **Team Keys** → **+**. Name `Codemagic`, Access **App Manager**. Generate.
   - Download the `.p8` file (Apple only lets you download it once).
   - Copy the **Issuer ID** (top of the page) and the key's **Key ID**.

## 3. Set up the cloud build on Codemagic (you, 15 minutes)
1. Sign up at codemagic.io with your GitHub account (the free plan includes monthly Mac build minutes).
2. **Add application** → GitHub → choose `japanese-tutor-ios` → project type **codemagic.yaml**.
3. Make the signing key: double-click `tools/make-signing-key.bat` in this folder on your PC.
   It saves the key in your Documents folder (outside the repo) and copies it to your clipboard.
4. In Codemagic, open the app → **Environment variables**. Add these four, each in group **app_store**,
   each with **Secure** ticked:

   | Name | Value |
   |---|---|
   | `CERTIFICATE_PRIVATE_KEY` | paste from step 3 (the whole text, including the BEGIN/END lines) |
   | `APP_STORE_CONNECT_PRIVATE_KEY` | open the `.p8` file in Notepad and paste all of it |
   | `APP_STORE_CONNECT_KEY_IDENTIFIER` | the Key ID |
   | `APP_STORE_CONNECT_ISSUER_ID` | the Issuer ID |

5. Click **Start new build** → branch `main` → workflow **iOS App Store build**.
   It takes roughly 15–25 minutes. On success the build appears in App Store Connect → **TestFlight**
   (Apple processes it for another 5–30 minutes).

If the build fails, download the log from Codemagic and share it with Claude.

## 4. Try it on your iPhone (you, 5 minutes)
1. Install **TestFlight** from the App Store on your iPhone.
2. App Store Connect → your app → **TestFlight** → **Internal Testing** → **+** → add yourself.
3. Open the invite on your phone and install. Check the audio, kana lessons and reviews.

## 5. Fill in the store page and submit (you, 20 minutes)
In App Store Connect → your app → **iOS App 1.0 Prepare for Submission**:
1. Paste the text from `store/STORE_LISTING.md` (promotional text, description, keywords, URLs).
2. Upload the 7 screenshots from `store/screenshots/` into the **6.9" Display** slot.
3. **Build**: choose the build Codemagic uploaded.
4. **App Review Information**: no sign-in required; paste the review notes from the listing file.
5. Left sidebar: **App Privacy** → follow the "App Privacy" section of `store/STORE_LISTING.md`
   (declare "Other User Content" for the optional AI tutor). Publish.
   **Age Rating** → follow the listing file. **Pricing and Availability** → Free.
6. **Add for Review** → **Submit for Review**.

Apple emails you when it's approved. Choose to release automatically or press **Release** yourself.

---

## Updating the app later
1. Change files in `www/` (or ask Claude to).
2. For a new App Store version, raise `MARKETING_VERSION` in `ios/App/App.xcodeproj/project.pbxproj`
   (e.g. 1.0 → 1.1). Build numbers go up automatically.
3. Push to GitHub, start a new Codemagic build, then create the new version in App Store Connect and submit.
