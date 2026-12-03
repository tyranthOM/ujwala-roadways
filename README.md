# Ujwala Roadways | Running Remaining

Minimal quotation and dispatch entry web application for Ujwala Roadways Transport and Logistics, built with Next.js (App Router), TypeScript, and Tailwind CSS.

## Project Structure

```text
ujwala-roadways/
├── public/
│   ├── logo.png
│   └── favicon.ico
├── src/
│   ├── app/
│   │   ├── globals.css
│   │   ├── icon.svg
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── privacy/page.tsx
│   │   └── terms/page.tsx
│   ├── components/
│   │   ├── AutocompleteInput.tsx
│   │   ├── DatePickerDDMM.tsx
│   │   ├── DispatchWorkspace.tsx
│   │   ├── Footer.tsx
│   │   ├── Header.tsx
│   │   ├── PartyAddOns.tsx
│   │   ├── PartyRow.tsx
│   │   ├── QuotationPreview.tsx
│   │   └── SavedEntriesList.tsx
│   ├── lib/
│   │   ├── bales.ts
│   │   ├── date.ts
│   │   ├── storage.ts
│   │   └── validation.ts
│   └── types/
│       └── dispatch.ts
├── .env.example
├── next.config.ts
├── package.json
└── tsconfig.json
```

## Setup and Run Locally

1. Install dependencies:

```bash
npm install
```

2. Copy environment template if needed:

```bash
cp .env.example .env.local
```

3. Start the development server:

```bash
npm run dev
```

Open `http://localhost:3000`.

## Production Build

```bash
npm run build
npm run start
```

## Storage Adapter

Entries are currently persisted in browser `localStorage` via `src/lib/storage.ts` behind the `DispatchStorage` interface. To move to Postgres or an API backend later, implement `DispatchStorage` in `src/lib/storage.ts` without modifying UI components.

## Deploy to Vercel

1. Push this repository to GitHub (`tyranthOM/ujwala-roadways`).
2. Import the repository in Vercel or deploy with the Vercel CLI (`vercel --prod`).
3. Configure any environment variables from `.env.example` in Vercel Project Settings.
4. Connect your custom domain in Vercel Project Settings -> Domains.
5. Every push to `main` automatically triggers a production deployment on Vercel.
