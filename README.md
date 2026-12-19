# Prethish G. A. — Experimental 3D AI Lab Portfolio

Standalone **React + Three.js + TypeScript + Vite** portfolio engineered for **Prethish G. A.** (AI Application Developer at Vered Solution, ex-KESS, B.Tech ADS 2021–2025, 4x Published NLP Researcher).

## Quick Start

```bash
cd portfolio
npm install
npm run dev
```

Open `http://127.0.0.1:5173` in your browser.

## Updating Temp Data & Adding WhatsApp Later

All profile copy, experience bullets, projects, verified papers, and service packages live in a single file:

- `src/data/portfolioData.ts`

1. **Preview edits in the browser**: Click the **`Info / Temp Data`** toggle in the top bar to view all `VERIFIED` vs `TEMP` fields, edit them live, and click **Copy Updated Data**.
2. **Enable Direct WhatsApp Inquiries Later**: Open `src/data/portfolioData.ts` and set `whatsappNumber` (digits only with country code, e.g. `"919876543210"`). Every service track and the Project Brief Composer will automatically switch to an active `wa.me` link pre-filled with the client's selected item and scope.

## Production Build & Free Hosting (Vercel / Netlify)

```bash
npm run build
```

Upload the `portfolio` folder to GitHub and connect to Vercel or Netlify (`Build command: npm run build`, `Output directory: dist`).
