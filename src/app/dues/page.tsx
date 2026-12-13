import type { Metadata } from "next";
import { DuesDashboard } from "@/components/DuesDashboard";

export const metadata: Metadata = {
  title: "Dues Dashboard | Ujwala Roadways",
  description:
    "Pending freight ledger, payment tracking, and monthly statement drafts for Ujwala Roadways.",
};

export default function DuesPage() {
  return <DuesDashboard />;
}
