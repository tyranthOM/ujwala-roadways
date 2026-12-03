export type ProfileKind = "company" | "party";

export interface CompanyProfile {
  id: string;
  name: string;
  gstId: string;
  phone: string;
  address?: string;
  updatedAt: string;
}

export interface PartyProfile {
  id: string;
  name: string;
  gstId: string;
  phone: string;
  address?: string;
  updatedAt: string;
}
