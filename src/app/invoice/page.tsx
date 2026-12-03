import type { Metadata } from "next";
import { InvoiceWorkspace } from "@/components/InvoiceWorkspace";

export const metadata: Metadata = {
  title: "GST Tax Invoice | Ujwala Roadways",
  description:
    "Pre-printed A4 GST Tax Invoice entry and alignment print system for Ujwala Roadways.",
};

export default function InvoicePage() {
  return <InvoiceWorkspace />;
}
