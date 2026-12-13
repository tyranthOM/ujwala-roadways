import type { Metadata } from "next";
import { OcrWorkspace } from "@/components/OcrWorkspace";

export const metadata: Metadata = {
  title: "OCR Challan & GP Scanner | Ujwala Roadways",
  description:
    "Client-side Tesseract.js and PDF.js document scanner for Ujwala Roadways challans and gate passes.",
};

export default function OcrPage() {
  return <OcrWorkspace />;
}
