# 🔥 Git Wrapped

**Spotify Wrapped, but for your GitHub.** Connect your GitHub account and get a beautiful, animated story revealing your coding year — your stats, languages, habits, and coder archetype.

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-38bdf8?logo=tailwindcss)

## ✨ Features

- **Full-screen story experience** — Tap-through flash cards like Spotify Wrapped / Instagram Stories
- **Commit Heatmap** — Your contribution grid animated cell-by-cell
- **Language Breakdown** — Top languages with animated bar charts
- **Productivity Clock** — Radial chart showing when you code (Night Owl? Early Bird?)
- **Commit Vibes** — Categorizes your commit messages (feat / fix / refactor / wip / docs)
- **Coder Archetype** — One of 8 personalities based on your coding behavior
- **Shareable Card** — Download a PNG summary card or copy a share link
- **Cyberpunk Audio** — Synthesized ambient drone, glitch bleeps, and transition sounds (Web Audio API)
- **Keyboard & touch navigation** — Arrow keys, spacebar, or tap anywhere

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- A [GitHub OAuth App](https://github.com/settings/developers)

### 1. Clone & install

```bash
git clone https://github.com/hdama2992/Git-Wrapped.git
cd Git-Wrapped/git-wrapped
npm install
```

### 2. Create a GitHub OAuth App

Go to **[GitHub Developer Settings](https://github.com/settings/developers)** → **New OAuth App**:

| Field | Value |
|-------|-------|
| Application name | `Git Wrapped` |
| Homepage URL | `http://localhost:3000` |
| Authorization callback URL | `http://localhost:3000/api/auth/callback/github` |

### 3. Configure environment

```bash
cp .env.local.example .env.local
```

Fill in your credentials:

```env
GITHUB_ID=your_client_id
GITHUB_SECRET=your_client_secret
NEXTAUTH_SECRET=run_openssl_rand_-base64_32
NEXTAUTH_URL=http://localhost:3000
```

### 4. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and click **Connect GitHub**.

## 🎭 Archetypes

| Archetype | Trigger |
|-----------|---------|
| 🌙 The Midnight Refactorer | Codes late night + mostly refactors |
| 🎯 The One-Commit Wonder | ≤50 commits (quality over quantity) |
| 🔥 The Streak Machine | 30+ day streak |
| 🌍 The Polyglot | 5+ languages |
| ⚔️ The Weekend Warrior | 35%+ commits on weekends |
| 🌅 The Early Bird | Peak hours 5–8am |
| 🔧 The Fix-It Felix | More fixes than features |
| 🏭 The Feature Factory | Default — you ship features |

## 🛠 Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Auth:** NextAuth.js (GitHub OAuth)
- **Styling:** Tailwind CSS v4
- **Animations:** Framer Motion
- **Audio:** Web Audio API (synthesized, no files)
- **Export:** html-to-image

## 📁 Project Structure

```
git-wrapped/
├── src/
│   ├── app/
│   │   ├── page.tsx              # Landing page
│   │   ├── wrapped/page.tsx      # Story experience
│   │   └── api/
│   │       ├── analyze/route.ts  # GitHub data fetching & analysis
│   │       └── auth/[...nextauth]/route.ts
│   ├── components/
│   │   ├── story/                # Full-screen story slides
│   │   │   ├── StoryIntro.tsx
│   │   │   ├── StoryStats.tsx
│   │   │   ├── StoryHeatmap.tsx
│   │   │   ├── StoryLanguages.tsx
│   │   │   ├── StoryClock.tsx
│   │   │   ├── StoryVibes.tsx
│   │   │   ├── StoryArchetype.tsx
│   │   │   └── StoryShare.tsx
│   │   └── Providers.tsx
│   └── lib/
│       ├── auth.ts               # NextAuth config
│       ├── audio.ts              # Cyberpunk audio engine
│       ├── github.ts             # GitHub API + analysis
│       └── types.ts              # TypeScript interfaces
```
