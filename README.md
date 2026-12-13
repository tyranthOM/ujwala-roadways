# Ujwala Roadways Operations Suite

Unified transport and logistics workspace combining dispatch loading, pre-printed GST invoicing, pending dues ledger management, and client-side OCR challan/gate-pass extraction.

- **Live Deployment:** https://ujwala-roadways.vercel.app

## Directory Structure

```text
ujwala-roadways/
├── public/                        # PWA icons, manifest assets, and local PDF.js worker
│   ├── pdf.worker.min.mjs
│   └── sw.js
├── src/
│   ├── app/                       # Next.js App Router pages
│   │   ├── page.tsx               # Loading & dispatch entry (/)
│   │   ├── invoice/page.tsx       # Pre-printed A4 GST Tax Invoice (/invoice)
│   │   ├── dues/page.tsx          # Pending freight & extra charges ledger (/dues)
│   │   ├── ocr/page.tsx           # Client-side challan & GP OCR scanner (/ocr)
│   │   ├── profile/page.tsx       # Company & party profile manager (/profile)
│   │   ├── calibration/page.tsx   # Printer alignment calibration (/calibration)
│   │   ├── privacy/page.tsx       # Privacy Policy (/privacy)
│   │   └── terms/page.tsx         # Terms and Conditions (/terms)
│   ├── components/                # Dispatch, Invoice, Dues, and OCR UI modules
│   ├── config/                    # Invoice print coordinates & OCR keyword rules
│   ├── lib/                       # Invoice math, INR formatting, OCR extractor, local storage
│   └── types/                     # TypeScript schemas for dispatch, invoice, dues, and OCR
├── package.json
└── README.md
```

## Quick Start

### 1. Install Dependencies & Run Dev Server

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

### 2. Production Build & Tests

```bash
npm run test:ocr
npm run test:money
npm run build
```

## Core Pipeline & Modules

1. **Loading & Dispatch (`/`):** Records party-wise loading entries, bale counts, and LR details offline-first with instant WhatsApp dispatch summaries.
2. **Pre-Printed GST Tax Invoice (`/invoice` & `/calibration`):** Computes GST line items, converts totals to Indian Rupees in words, and aligns A4 overlay prints for pre-printed stationery.
3. **Dues Dashboard (`/dues`):** Tracks pending freight and extra charges by month and party, visualizes daily pending balances, records partial/full payments, and generates printable statement drafts.
4. **OCR Challan & GP Scanner (`/ocr`):** Converts PDFs (`pdfjs-dist`) and photos locally via `tesseract.js`, extracts party/challan/GP fields with confidence scoring and learned company keyword rules, and exports verified records to CSV without uploading images to any server.
5. **Profiles & Legal (`/profile`, `/privacy`, `/terms`):** Manages reusable company/party master records and documents local-first browser storage policies.

## Technical Notes

- **Zero-Server Privacy for OCR & Ledger Data:** All OCR recognition (`tesseract.js` + `pdf.worker.min.mjs`) and operational storage (`ocrStorage.ts`, `duesStorage.ts`, `storage.ts`) run entirely inside the browser.
- **Consolidated Suite:** Incorporates the `ujwala-ocr` and `ujwala-dues` modules alongside the core `ujwala-roadways` dispatch and GST invoicing platform.
