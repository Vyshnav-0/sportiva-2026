# Carrom Live Viewer

This is a Next.js web application to view live carrom scores.

## Deployment Instructions

### Option 1: Vercel (Recommended)
1. Push this `carrom_web_viewer` folder to a GitHub repository.
2. Go to [Vercel](https://vercel.com) and log in.
3. Click **Add New > Project**.
4. Import your GitHub repository.
5. Keep the default settings.
6. Click **Deploy**.
   
Your site will support live viewing and dynamic routes (e.g., `/match/123`) out of the box.

### Option 2: GitHub Pages
GitHub Pages is static-only. Since this app uses dynamic routes (`/match/:id`), it is tricky to host on GitHub Pages without configuration hacks.
If you strictly need GitHub Pages:
1. You must change `next.config.ts` to include `output: 'export'`.
2. Dynamic routes might return 404 on refresh unless you use a hash-router strategy or a 404 redirect hack.
**We strongly recommend Vercel** for this use case as it is free and supports Next.js natively.

## Running Locally
```bash
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).
