# YALCIT — Yet Another Live Classroom Interaction Tool

[![Live App](https://img.shields.io/badge/Live%20Demo-quiz.practicenow.eu-4f46e5?style=for-the-badge)](https://quiz.practicenow.eu)
[![React 19](https://img.shields.io/badge/React-19-06b6d4?style=for-the-badge&logo=react&logoColor=white)](https://react.dev)
[![Supabase](https://img.shields.io/badge/Supabase-Postgres%20%2B%20RLS-10b981?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com)

> 🌐 **Live Application:** Available to use free at [**https://quiz.practicenow.eu**](https://quiz.practicenow.eu) (or via [https://yalcit.practicenow.eu](https://yalcit.practicenow.eu)).

**Yalcit** is a free, open-source real-time classroom quiz and live interaction platform built with **React 19**, **TypeScript**, **Tailwind CSS v4**, and **Supabase** (PostgreSQL, Row-Level Security, Realtime Presence & Postgres Changes, and Storage).

---

## ✨ Key Features

- **Instant Solo Practice Demo (No Account Needed)**: Anyone landing on [`quiz.practicenow.eu`](https://quiz.practicenow.eu) can immediately test **8 built-in starter quizzes (80 questions)** across Geography, Science, Tech/CS, Math, English B1–B2, History, Arts & Literature, and Classroom Icebreakers with speed bonuses, streaks, and answer explanations.
- **Instant Student Join (No Account Required)**: Students join via a 6-character room code or locally generated QR code using Supabase Anonymous Auth, with late-joiner synchronization, answer streak counter, countdown progress bar, and local draft answer persistence across tab switches.
- **Live Presenter Control & Projection**:
  - Real-time student lobby via Supabase Presence + one-click **Test Student Tab** button.
  - Multiple-choice (with optional question & option images + legacy TV gradient CSS fallbacks) and open-ended questions.
  - Explanation notes displayed to both the projector and students on reveal.
  - Instant question interruption (`⚡ Interrupt & Finish Question Now`), keyboard shortcuts (`Space` / `→` to advance, `F` for fullscreen), and synthesized Web Audio sound effects with mute toggle.
  - Animated live vote distribution charts (Recharts), anonymized open-ended word clouds, and celebratory podium reveal.
- **Mobile-Friendly Presenter Sign-In**: Supports password visibility toggle, Email Magic Link, and local in-browser **QR Login Transfer** between devices.
- **Hardened Server-Side Security & Grading**: Speed-based (500–1,000 pts) or standard (100 pts) scoring computed inside PostgreSQL triggers, strict Row-Level Security isolating answer keys until reveal, role escalation protection, and CSV formula-injection neutralization.
- **Reusable Quiz Library & Community Sharing**:
  - Preview quizzes before hosting, reorder/duplicate questions in the editor, and fork public shared templates.
  - Organize quizzes with **Categories**, **Personal Folders**, and **`#tags`** (backed by PostgreSQL GIN indexes).
  - Bulk **JSON & YAML** import/export and interactive `(?)` User Guide (`USER_GUIDE.md`).
  - **Session History & CSV Gradebook Export** for teachers to download student rankings and accuracy.

---

## 🛠️ Local Development

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   Copy `.env.example` to `.env` and fill in your Supabase project URL and publishable anon key:
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-publishable-key
   ```

3. **Start the development server**:
   ```bash
   npm run dev
   ```

4. **Build for production**:
   ```bash
   npm run build
   ```

5. **Run Cucumber BDD tests**:
   ```bash
   npm run test
   ```

---

## 🚀 Automated Deployment (GitHub Pages & Vercel / Cloudflare Pages)

The project is pre-configured to deploy seamlessly to **both** GitHub Pages and root-domain hosts (Vercel, Cloudflare Pages, Netlify):

### 1. GitHub Pages (Automated via GitHub Actions)
- Workflow: [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) runs automatically on every push to `main`.
- **One-time setup in GitHub**:
  1. Go to your repository on GitHub → **Settings** → **Pages**.
  2. Under **Build and deployment** → **Source**, select **GitHub Actions**.
  3. Every push to `main` automatically builds and publishes to your custom domain (`public/CNAME`) or `https://<username>.github.io/yalcit/`.

### 2. Vercel / Cloudflare Pages / Netlify
- SPA routing rules are pre-configured in [`vercel.json`](vercel.json) and [`public/_redirects`](public/_redirects).
- Simply import the GitHub repository in Vercel or Cloudflare Pages (`Build command: npm run build`, `Output directory: dist`) and it will deploy to a root domain automatically on every push.

---

## 💬 Feedback & Ideas

Found a bug on a projector/TV/phone, want to request a feature, or have a starter quiz topic to suggest?
- 🐛 **[Report a Bug or Suggest a Feature](https://github.com/tigran-a/yalcit/issues/new/choose)**
- 💡 **[General Feedback & Quiz Sharing (Discussions)](https://github.com/tigran-a/yalcit/discussions)**

