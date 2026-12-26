# D & S Kakeibo

A warm, light, iPhone-style household kakeibo PWA built with **React + Vite + Tailwind CSS + Firebase**, deployed to **GitHub Pages** (`https://squipan.github.io/monthly/`).

## Features
- **Works on both phones & desktops** — Installable as a home screen app (PWA) on iOS/Android and responsive on desktop.
- **Any year** — Switch smoothly between past, current, and future years (starts completely fresh with `¥0` debt for 2027).
- **Monthly Expenses** — Pre-loaded with Electricity (`電気`), Water (`水道`), Internet (`インターネット`), Groceries (`食費`), Daily & Other (`日用品・その他`), Eve / Dog (`イヴ`), Car & Tax (`車検・自動車税`), and Rakuten Credit (`楽天クレジット`), plus custom categories.
  - When a **necessary** expense is paid personally by D or S (instead of the Shared Wallet), it **automatically creates/updates/deletes a linked `Wallet → D/S` debt**.
  - One-tap **Copy last month's bills** helper for recurring utilities.
- **Shared Wallet** — Track D & S's monthly deposits, see split percentages, and view the live net wallet balance (deposits − wallet bills − settled wallet repayments + settled repayments to wallet).
- **Debts (All 6 directions)** — `D ↔ S`, `D ↔ Wallet`, and `S ↔ Wallet` with net summary cards, one-tap **Settle**, and **automatic cross-year carry-over** for unpaid debts.
- **Offline-friendly** — Uses Firestore persistent local cache so the app stays snappy even on weak reception.

---

## 1. Local Development
```bash
npm install
npm run dev
```
Without Firebase keys, the app runs seamlessly in **Local Mode** (browser storage) so you can preview it right away.

---

## 2. Create Your New Firebase Database (~3 minutes)
1. Go to [Firebase Console](https://console.firebase.google.com/) and create a new project (free **Spark** plan is plenty for 2 users).
2. **Authentication** → *Sign-in method* → Enable **Google** (recommended for iPhone/desktop) and/or **Email/Password**.
   - Under *Settings → Authorized domains*, add `squipan.github.io`.
3. **Firestore Database** → *Create database* → Choose **Tokyo (`asia-northeast1`)** for fastest speed in Japan, start in production mode.
4. Go to **Firestore Database → Rules** and paste the contents of [`firestore.rules`](./firestore.rules) (replace the two example emails with D's and S's emails, then click **Publish**).
5. **Project Settings → General → Your apps → Web (`</>`)** → Register app → copy the `firebaseConfig` values.
6. Create `.env.local` from `.env.example` and paste those values for local testing.

---

## 3. Replace & Deploy to `squipan.github.io/kakeibo`
1. Push this project to your `squipan/monthly` GitHub repository on branch `main`.
2. In your GitHub repo: **Settings → Secrets and variables → Actions → New repository secret** and add:
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_STORAGE_BUCKET`
   - `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `VITE_FIREBASE_APP_ID`
   - `VITE_ALLOWED_EMAILS` (optional, e.g. `d@gmail.com,s@gmail.com`)
3. In your GitHub repo: **Settings → Pages → Build and deployment → Source** → select **GitHub Actions**.
4. Push to `main` (or run the workflow manually) — GitHub Actions builds and publishes to `https://squipan.github.io/monthly/`.

### Installing on iPhone
Open `https://squipan.github.io/monthly/` in **Safari** → tap **Share** → **Add to Home Screen**.
