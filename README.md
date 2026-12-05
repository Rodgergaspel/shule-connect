# Daro School Online — deploy kit

> **New name (5 Dec 2026):** this project was called *Shule Connect*. Another product already uses that name, so everything is now **Daro School Online**: the app, website, Android/Windows/Mac/Linux apps (new app ID `ke.daroschool.app`), **Daro School OS**, **Daro Office**, **Daro AI** and **Daro Coins**. Download files are now `DaroSchool.apk`, `DaroSchool-Setup.exe`, `DaroSchool-Mac.dmg`, `DaroSchool-Linux.AppImage` and `DaroSchoolOS.iso`. Because the app ID changed, phones and computers that had Shule Connect install Daro School Online as a new app; uninstall the old one.

Created by Angel. This folder is everything needed to put Daro School Online live:

| Folder / file | What it is |
|---|---|
| `site/index.html` | The website (home page) |
| `site/privacy.html` | Privacy policy (needed for Google Play and the App Store) |
| `site/app/` | The web app (also used inside the Android and Windows apps) |
| `site/app/config.js` | Live settings: logins, SMS, M-Pesa, video. Empty = demo mode |
| `electron/` | The Windows, Mac and Linux app, with Parent Safe Mode (launcher + web filter) |
| `os/` | Builds Daro School OS, the bootable ISO |
| `scripts/fill.sh` | Fills in your website address and repository name during builds |
| `capacitor.config.json` | The Android (and later iPhone) app |
| `.github/workflows/build.yml` | Robot that builds the apps and publishes the website on every update |
| `assets/` | App icon and splash screen |

After setup, your links are:

| | Link |
|---|---|
| Website | `https://YOUR-NAME.github.io/daro-school-online/` |
| Web app (and iPhone) | `https://YOUR-NAME.github.io/daro-school-online/app/` |
| Android | `https://YOUR-NAME.github.io/daro-school-online/download/DaroSchool.apk` |
| Windows | `https://github.com/YOUR-NAME/daro-school-online/releases/latest/download/DaroSchool-Setup.exe` |
| Mac & iMac | `…/releases/latest/download/DaroSchool-Mac.dmg` |
| Linux | `…/releases/latest/download/DaroSchool-Linux.AppImage` |
| Chromebook | Open the web app in Chrome → Install (or the Android APK) |
| Daro School OS | `…/releases/latest/download/DaroSchoolOS.iso` |

With your own domain (step 6) they become `https://daroschoolonline.com`, `/app/`, `/download/DaroSchool.apk`.

---

## Step 1 — Unzip
Unzip `daro-school-online.zip` on a computer. You get one folder, `daro-school-online`.

## Step 2 — Make the GitHub repository (5 minutes)
1. Sign in at github.com.
2. Top right **+** → **New repository**.
3. Name: `daro-school-online`. Choose **Public** (free website hosting and public download links need it). Tick nothing else. **Create repository**.

## Step 3 — Upload the files
Easiest: install **GitHub Desktop** (desktop.github.com), sign in, **File → Clone repository → daro-school-online**, copy everything from the unzipped folder into the cloned folder (including the hidden `.github` folder), then **Commit to main** → **Push origin**.

In the browser instead: on the repository page click **uploading an existing file**, drag in everything inside the `daro-school-online` folder, **Commit changes**. Then check that `.github/workflows/build.yml` is there. If it is missing (some computers hide folders starting with a dot): **Add file → Create new file**, type the name `.github/workflows/build.yml`, paste the text from the kit page's “Copy build robot” button, **Commit changes**.

## Step 4 — Switch on the website
Repository → **Settings → Pages** → under **Source** pick **GitHub Actions**.

## Step 5 — Build everything
Repository → **Actions** tab → **Build and deploy** → **Run workflow** (it also runs by itself on every upload). It takes about 30–40 minutes (the OS image is the slowest). When all seven steps are green, open your links from the table above.

Test before telling anyone:
- Website opens, Download section shows your phone's platform first.
- Android: download the APK on a phone, open it, allow “install unknown apps” for your browser, install, sign in.
- Windows: download the installer, “More info → Run anyway”, install, open from the Start menu.
- iPhone: open the web app link in **Safari** → Share → **Add to Home Screen**.
- Mac: open the .dmg, drag Daro School Online to Applications, then right-click it → **Open** the first time (the app is not yet signed by Apple).
- Chromebook: open the web app in Chrome → the **Install** icon at the right of the address bar.
- Daro School OS: see the section below.

## Step 6 — Your own domain: daroschoolonline.com (about US$10–15 a year)
1. Buy `daroschoolonline.com` at any registrar that sells .com (for example Truehost, HostPinnacle, Namecheap or GoDaddy), if you have not already.
2. On GitHub first: **Settings → Pages → Custom domain** → type `daroschoolonline.com` → **Save**. (GitHub asks for this before the DNS step, so nobody else can claim the domain.)
3. **Settings → Secrets and variables → Actions → Variables → New repository variable**: name `DOMAIN`, value `daroschoolonline.com`. Optional variable `WHATSAPP`, e.g. `254723116088`.
4. At the registrar, open the domain's **DNS / Zone editor** and add (delete any old `A` or `AAAA` records for `@`, and any parking page):
   | Type | Host / Name | Value |
   |---|---|---|
   | A | @ | 185.199.108.153 |
   | A | @ | 185.199.109.153 |
   | A | @ | 185.199.110.153 |
   | A | @ | 185.199.111.153 |
   | CNAME | www | YOUR-NAME.github.io |
5. **Actions → Build and deploy → Run workflow**. DNS changes take from a few minutes to 48 hours.
6. When **Settings → Pages** shows the domain as working, tick **Enforce HTTPS** (the certificate can take up to a day).
7. Optional: profile **Settings → Pages → Add a domain** to verify `daroschoolonline.com` with a TXT record, so no one else can ever use it on GitHub.
8. Optional: rename the repository to `daro-school-online` (**Settings → General**) once the domain works.

## Step 7 — Updating the app later
Change files (for example replace `site/app/index.html` with a newer version) and upload/commit again. The robot rebuilds the website, Android and Windows apps automatically. Installed web/iPhone apps update themselves; Android and Windows users download the new version.

---

## School office (in the app)
- **Bursar / Accounts** role (given by the administrator): fees office with billed, collected and outstanding totals, per-learner balances, record bank/cash payments, statements as PDF (print, download or send inside the app), automatic reminders 14, 7, 3 and 1 days before the due date and the day after, and the school’s own M-Pesa Paybill.
- **Parents**: fee balance and due date on Home, pay by M-Pesa prompt or from the M-Pesa menu (Paybill + admission number), receipts in their Messages.
- **Messages & calls**: every update (fees, results, absences, notices, bus) arrives in the app’s Messages. Parents, teachers, the bursar, the head teacher and drivers can chat, send photos and PDFs, and make voice or video calls inside the app — no phone numbers shared. Students can message their class teacher (parents can read it); calls are for adults only.
- **Results**: class teachers enter marks and publish; parents get them in Messages; report cards as PDF.
- **Absences**: marking a learner absent messages the parent.
- **Notices & alerts** posted by staff also go to parents’ Messages.
- **Songs, videos & games**: original sing-along songs (animated, read aloud to a beat) and learning games for PP1–Grade 3, Grades 4–6, 7–9 and 10–12.
- **Driver portal**: the driver turns on live view for the families on the bus; it lasts until the end of term and stops by itself if a child leaves the bus, a parent leaves or the driver changes (the new driver turns it on again). Transfer requests are accepted by the receiving driver or the administration. Only the driver, head teacher, class teachers and families registered on a bus can see it.
- **Trip photos**: the driver or staff upload photos of a trip; families on that bus view and download them (one by one or all as a zip). Photos delete themselves after 7 days.

### App Center: Android and Windows apps on Daro School OS
Parent controls → **📲 Apps** (parent PIN):
- **Android apps (.apk):** press **Set up Android** once (downloads about 1 GB; tick "Include Google Play" only if you want the Play Store and have a Google account). Then **Install an app** and choose the .apk. Android runs with Waydroid in its own full-screen window. Android's own web browser is switched off.
- **Windows apps (.exe, .msi):** **Install an app** and choose the installer; follow its steps. Windows apps run with Wine. Many programs work (for example GeoGebra, Scratch Desktop, Notepad++, many school programs); some do not, especially games with anti-cheat, drivers and hardware tools.
- **Mac apps:** cannot run on Daro School OS (or any non-Apple computer). Use the app's Android, Windows or web version.
- **Where to get the files:** a USB stick (it opens by itself) or the Safe browser while Parent controls are unlocked (downloads go to *Downloads › Apps*).
- Installed apps appear as tiles on the home screen. While one is open, a **🏠 Close app · Home** button stays in the corner.
- **Safety:** only a parent can install or remove apps. All apps use the family-safe DNS filter (Android included), but an app that brings its own encrypted DNS or VPN can get round it — install only apps you trust.
- Android needs a computer with 4 GB RAM or more and working graphics; it may not start inside virtual machines.

## Daro Office (Docs, Sheets, Slides and typing tutor)
Open it from the app (Learn → **Daro Office**), from `office.html`, or from the Docs, Sheets, Slides and Typing tiles on the desktop launcher and Daro School OS.
- **Folder:** everything is kept in **Daro Data › Office** (Documents, Spreadsheets, Presentations). On Windows, Mac, Linux and the OS, files saved with 💾 land in *Documents › Daro Data › Office*.
- **Docs (like Word):** styles and headings, fonts, colours, bullets, tables, pictures, links, page breaks, find and replace, spell check (English and Kiswahili), word count. Saves as **.docx**, PDF, .html or .txt; opens .docx, .html and .txt.
- **Sheets (like Excel):** formulas (SUM, AVERAGE, MIN, MAX, COUNT, IF, ROUND, RANK, COUNTIF, SUMIF and more), AutoSum, number formats (KSh, %), sorting, rows, charts (bar, line, pie). Saves as **.xlsx** or .csv; opens .xlsx and .csv. Templates: budget, marks list with CBC levels, timetable.
- **Slides (like PowerPoint):** 4 layouts, 8 designs, pictures, speaker notes, full-screen presenting. Saves as **.pptx** or PDF.
- **✨ Daro AI (works offline):** check my writing, summarise, outline, better words, make a quiz, turn a document into slides, read aloud, dictate; spreadsheet insights, smart fill, explain a formula, CBC levels, best chart; slides from notes or a topic, design ideas, speaker notes, slide check.
- **Typing tutor:** 12 lessons from the home row to a 1-minute speed test, a colour keyboard showing which finger to use, words per minute, accuracy and stars. "Practise typing this" in Docs turns your own writing into a lesson.
- **Online Daro AI (optional):** the "Ask Daro AI" box (improve, shorter, simpler, to Kiswahili, feedback) needs a server. Set `AI: true` and `API_BASE` in `site/app/config.js`, and make your server answer `POST /api/ai` with JSON `{task, text}` → `{text}`, calling an AI service with your secret key kept on the server. Keep its instructions student-safe (tutor, not cheat). Until then the offline helpers work everywhere.

## AI & Future Skills (in the app)
Learn → **AI & Future Skills**: lessons for PP1–Grade 3, Grade 4–6, Grade 7–9 and Grade 10–12 on understanding AI, prompting (the **KAZI** recipe: Kazi/task, About, Zoom in on format, Inspect), human skills that don't need AI (unplugged challenges), and living with AI and new technology. Includes a Prompt coach, a quiz, "My AI promise" and a teacher guide.

## Parent Safe Mode (Windows, Mac, Linux apps)
1. Open Daro School Online → **Set up Safe Mode** (or the **🔒 Parent** button) → create a parent PIN.
2. Safe Mode makes the app full screen, starts it with the computer, and filters the web:
   - Cloudflare for Families secure DNS blocks adult and malware sites;
   - a built-in list blocks betting, dating, proxy and piracy sites and unsafe words in addresses;
   - SafeSearch is forced on Google, Bing and DuckDuckGo, and YouTube runs in Restricted Mode;
   - downloads are switched off;
   - **Only sites I allow** mode for young children.
3. Parent controls (PIN): allowed/blocked sites, colour, home look, student details and lock, start with the computer, close the app.

### What's on the student's home screen (Windows, Mac, Linux and the OS)
- **Setup when installing:** 10 colours (Navy, Forest, Purple, Sunset, Ocean, Rose, Kenya, Midnight, Coffee, Teal) → 6 home looks → student details → student lock → parent PIN (→ Wi-Fi on the OS).
- **6 home looks:** Grid (big tiles), Glass (frosted panels), Dock (big clock, apps in a dock), Sidebar (apps on the left, files and quick start on the right), Focus (clock, search and six favourites), Neon (dark, futuristic glow).
- **Lock screen if lost:** clock plus "This computer belongs to…" with the student's name, admission number, school and a phone/email to call if found. Locks at start-up and after 5–30 minutes idle; unlocks with the student PIN (or parent PIN), or a tap if no student PIN.
- **Docs, Sheets, Slides and Typing tutor:** open the built-in **Daro Office** (see above). Saved files go to Documents › Daro Data › Office and are listed in **My files**, where they can also be opened in LibreOffice (built into the OS) or Microsoft Office.
- **Online lesson / Join a meeting:** opens today's class from the app timetable, or joins with a code or a meet.jit.si link from the teacher.
- **Voice search 🎤:** works offline (English) using a small speech pack the robot downloads while building.
- **Lens 📷:** point the camera at a book, board or worksheet (or choose a photo) → it reads the text offline (English and Kiswahili) → Search it, Copy it, save the photo, or **Type into new document**.
4. Be honest with yourself about limits: on Windows and Mac a determined child can still press Ctrl+Alt+Delete or Cmd+Option+Esc. For real protection give the child their **own account without admin rights** and set Daro School Online to start in it; add Microsoft Family Safety or Apple Screen Time for time limits.

## Daro School OS (the bootable ISO)
A complete operating system (Ubuntu 24.04 base) that starts straight into Daro School Online in Safe Mode. There is no desktop, no terminal and no other screen to switch to; the whole computer uses family-safe DNS; only the parent PIN opens settings.

**Which computers:** one ISO starts in both **UEFI** and **Legacy (BIOS/CSM)** mode, with or without Secure Boot, and installs so the disk also starts in either mode. Windows PCs and laptops with Intel/AMD 64-bit chips (BIOS or UEFI, Secure Boot supported), Intel Macs and iMacs (2008–2020). Intel Chromebooks only after replacing their firmware (MrChromebox, advanced). **Not:** Apple M1–M4 Macs, ARM Chromebooks, phones or tablets; use the app or web app there.

**Make the USB stick:** download `DaroSchoolOS.iso` (about 1.5–2 GB) from **Releases**. If GitHub shows it in parts (`DaroSchoolOS.iso.part0`, `.part1` …, because GitHub allows 2 GB per file), download all the parts and follow `HOW-TO-JOIN-THE-ISO.txt` to join them → write it to a USB stick of 8 GB+ with **balenaEtcher** (Windows/Mac) or **Rufus** (Windows, choose "DD image" if asked).

**Start from the USB stick:** plug it in, switch on and press the boot-menu key: F12 (Dell, Lenovo), F9 (HP), Esc or F8 (Asus), F11 (MSI), F12/F2 (Acer). On a Mac hold **Option (⌥)** and pick "EFI Boot". Macs with the T2 chip (2018–2020): first allow external boot in Startup Security Utility. If a PC refuses, turn off Secure Boot in its settings.

**First start:** the setup asks for the colour, home look, student details, student lock and parent PIN, then Wi-Fi. LibreOffice Writer, Calc and Impress are built in. Everything works from the USB stick (settings are lost at shutdown unless installed).

**Install to the computer:** Parent controls → Computer → **Install…** → choose the disk → type ERASE. ⚠️ This erases the whole disk, including Windows/macOS and files. It keeps the PIN, theme and Wi-Fi you set.

**Build it yourself:** the robot builds it on every update. On any Ubuntu 24.04 computer: `sudo bash os/build-iso.sh DaroSchool-amd64.deb`.

## Turning on the live services (from demo mode to real)
Today the app runs in **demo mode**: every screen works, but sign-in codes, SMS, M-Pesa and live video are simulated and data stays on each phone. To go live, open accounts and fill `site/app/config.js`:

| Service | What it does | Where |
|---|---|---|
| Supabase | Phone logins and shared school data, live on all phones | supabase.com (free plan to start) |
| Africa's Talking | Sign-in codes and SMS alerts | africastalking.com |
| Safaricom Daraja | M-Pesa STK push for lessons and donations | developer.safaricom.co.ke (needs a Till or Paybill) |
| MTN MoMo | Mobile money in Uganda, Rwanda, Ghana | momodeveloper.mtn.com |
| Jitsi as a Service (8x8) | Safe live classes | jaas.8x8.vc (free tier) |
| Firebase Cloud Messaging (free) | Phone/computer notifications when a message arrives in Daro School Online | console.firebase.google.com |
| School M-Pesa Paybill | Parents pay fees straight to the school | Each school’s own Paybill on Safaricom Daraja (shortcode, passkey, confirmation URL) |

SMS, M-Pesa, MoMo and video tokens use secret keys, so they need a small server (`API_BASE`) — for example Supabase Edge Functions or Cloudflare Workers — with the routes `/api/sms`, `/api/pay/mpesa`, `/api/pay/momo`, `/api/pay/status/:id`, `/api/video/token` and `/api/push` (sends a notification when someone gets a message). For fees, `/api/pay/mpesa` receives `purpose: "fees"`, `paybill` and `account`: send the STK push to the **school’s own** Paybill, and record payments from the Daraja confirmation URL so they show in the bursar’s office automatically. Daro School Online never holds fee money. All messages, chats and calls stay inside Daro School Online (no WhatsApp, SMS or email needed); with Supabase connected they reach every phone instantly, and calls run on the same video service as live classes. Never put secret keys in `config.js`.

---

## Google Play Store (optional, US$25 once)
1. Make a Google Play Console account (play.google.com/console), as an organisation if you can.
2. The robot makes a test APK. For the store you need a signed release bundle (`.aab`) with an upload key — ask Claude to add a “release build” step with a keystore stored in GitHub Secrets.
3. Upload the `.aab`, add screenshots, the privacy policy link (`/privacy.html`), and complete **Data safety** and **Target audience**. Because children use the app, follow the **Families** policy.

## Apple App Store (optional, US$99 a year)
- Needs an Apple Developer account and a Mac (or a cloud Mac service such as Codemagic). Run `npx cap add ios`, open in Xcode, sign, upload.
- The name **“Daro School Online” is already used by another App Store app**, so the store listing needs a different name, e.g. “Daro School Online KE – School Bus & Learning”. Do a trademark search before registering the name.
- Until then, iPhone users install from Safari (Add to Home Screen); it has every feature.

## Help
If a build step turns red, open it, copy the red error text and paste it to Claude.

---

## Going live: logins, approvals, SMS, M-Pesa, live classes

Everything is already built. You only create the accounts and paste keys into GitHub;
the robots (`.github/workflows/supabase.yml` and `build.yml`) do the rest.
Where to paste: repository **Settings → Secrets and variables → Actions**.
**Secrets** are hidden (keys). **Variables** are visible (public values).

### 1. Logins, approvals and shared school data (Supabase, free to start)
1. supabase.com → New project. Region: closest to Kenya (e.g. Frankfurt or Mumbai). Save the database password.
2. Supabase → **Project Settings → API**: copy the **Project ref** and the **anon public** key.
3. supabase.com → **Account → Access Tokens** → new token.
4. In GitHub add:
   - Secrets: `SUPABASE_ACCESS_TOKEN`, `SUPABASE_DB_PASSWORD`
   - Variables: `SUPABASE_PROJECT_REF`, `SUPABASE_ANON_KEY`
5. **Actions → Server and database → Run workflow**, then **Build and deploy → Run workflow**.
6. Supabase → **Authentication → Sign In / Providers → Phone**: turn on.
7. Make yourself the first school administrator: sign up in the app, then Supabase → **SQL Editor**:
   ```sql
   update profiles set approved = true, role = 'admin'
   where phone = '254723116088';   -- your number, no +
   ```
   From then on, admins approve everyone else inside the app (Admin → Approvals).

### 2. Sign-in codes and alerts by SMS (Africa's Talking)
1. africastalking.com → create an app → copy the username and API key. Ask them for a sender ID (e.g. DAROSCHOOL).
2. GitHub secrets: `AT_USERNAME`, `AT_API_KEY`, `AT_SENDER_ID` (optional). Variable: `SMS_ON` = `true`.
3. Supabase → **Authentication → Hooks → Send SMS hook** → HTTPS →
   URL `https://<project-ref>.supabase.co/functions/v1/api/hooks/send-sms` → generate secret → save it as GitHub secret `SEND_SMS_HOOK_SECRET`.
4. Run both workflows again.

### 3. M-Pesa (Safaricom Daraja)
1. developer.safaricom.co.ke → create an app with **Lipa na M-Pesa**. Test first with the sandbox keys, then apply for Go Live with your Paybill or Till.
2. GitHub secrets: `MPESA_ENV` (`sandbox` or `production`), `MPESA_CONSUMER_KEY`, `MPESA_CONSUMER_SECRET`, `MPESA_SHORTCODE`, `MPESA_PASSKEY`,
   and for a Till: `MPESA_TYPE` = `till` and `MPESA_PARTYB` = your till number. Variable: `MPESA_ON` = `true`.
3. Run both workflows again. School fees are never collected by Daro School Online: parents pay the school's own Paybill.

### 4. Live classes (Jitsi as a Service, free tier)
1. jaas.8x8.vc → sign up → **API Keys** → add a key → download the private key.
2. GitHub secrets: `JAAS_APP_ID` (vpaas-magic-cookie-…), `JAAS_KEY_ID` (the key id), `JAAS_PRIVATE_KEY` (the whole private key file). Variable: `JAAS_APP_ID` (same value).
3. Run both workflows again.

Anything not set up stays switched off: the app says "being switched on" instead of pretending.
