# Ujwala Roadways | Running Remaining

Minimal quotation, dispatch entry, and pre-printed GST Tax Invoice print system for Ujwala Roadways Transport and Logistics, built with Next.js (App Router), TypeScript, and Tailwind CSS.

## Project Structure

```text
ujwala-roadways/
├── public/
│   ├── favicon.ico
│   ├── invoice-template.png     # Optional scan of your pre-printed A4 invoice paper
│   └── logo.png
├── src/
│   ├── app/
│   │   ├── calibration/page.tsx # Printer offset and scale calibration
│   │   ├── globals.css          # Screen + A4 0-margin print rules
│   │   ├── icon.svg
│   │   ├── invoice/page.tsx     # Pre-printed A4 GST Tax Invoice screen
│   │   ├── layout.tsx
│   │   ├── page.tsx             # Running Remaining quotation & dispatch entry
│   │   ├── privacy/page.tsx
│   │   └── terms/page.tsx
│   ├── components/
│   │   ├── AutocompleteInput.tsx
│   │   ├── CalibrationWorkspace.tsx
│   │   ├── DatePickerDDMM.tsx
│   │   ├── DispatchWorkspace.tsx
│   │   ├── Footer.tsx
│   │   ├── Header.tsx
│   │   ├── InvoiceLineItems.tsx
│   │   ├── InvoicePrintSheet.tsx
│   │   ├── InvoiceWorkspace.tsx
│   │   ├── PartyAddOns.tsx
│   │   ├── PartyRow.tsx
│   │   ├── QuotationPreview.tsx
│   │   ├── SavedEntriesList.tsx
│   │   └── SavedInvoicesList.tsx
│   ├── config/
│   │   └── invoiceLayout.ts     # All A4 millimetre coordinates in one config file
│   ├── lib/
│   │   ├── amountInWords.ts
│   │   ├── bales.ts
│   │   ├── date.ts
│   │   ├── invoiceMath.ts
│   │   ├── storage.ts
│   │   └── validation.ts
│   └── types/
│       ├── dispatch.ts
│       └── invoice.ts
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

2. Place a scan of your pre-printed A4 invoice paper at `public/invoice-template.png` for the faint live overlay preview.
3. Start the development server:

```bash
npm run dev
```

Open `http://localhost:3000`.

## Printer Calibration & Layout Config

- Edit millimetre positions (`x`, `y`, `width`, `fontSizePt`, `align`) for all fields and table columns in `src/config/invoiceLayout.ts` without touching UI components.
- Open `/calibration` to print crosshairs and field boxes onto blank template paper and adjust per-browser X/Y offsets (`0.5 mm` steps) and scale.
- In the browser print dialog, set **Scale: 100%**, **Margins: None**, and **Headers and footers: Off**.

## Production Build

```bash
npm run build
npm run start
```

## Deploy to Vercel

1. Push to `main` on `tyranthOM/ujwala-roadways` (auto-deploys to Vercel).
2. Configure any environment variables from `.env.example` in Vercel Project Settings.
