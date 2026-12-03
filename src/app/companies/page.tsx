import type { Metadata } from "next";
import { ProfilesManager } from "@/components/ProfilesManager";

export const metadata: Metadata = {
  title: "Profiles | Ujwala Roadways",
  description:
    "Manage and edit company and party profiles (name, GST ID, phone number, and address).",
};

export default function CompaniesPage() {
  return <ProfilesManager />;
}
