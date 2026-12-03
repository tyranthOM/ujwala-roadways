import type { Metadata } from "next";
import { CompaniesManager } from "@/components/CompaniesManager";

export const metadata: Metadata = {
  title: "Company Profiles | Ujwala Roadways",
  description:
    "Manage and edit sender company profiles (name, GST ID, and phone number).",
};

export default function CompaniesPage() {
  return <CompaniesManager />;
}
