export type AddOnKind = "remarks" | "freight" | "packing" | "custom";

export interface AddOnPreset {
  kind: AddOnKind;
  label: string;
  placeholder: string;
  inputMode?: "text" | "decimal";
}

export const ADD_ON_PRESETS: AddOnPreset[] = [
  {
    kind: "remarks",
    label: "Remarks",
    placeholder: "Delivery note or handling instruction",
    inputMode: "text",
  },
  {
    kind: "freight",
    label: "Freight amount",
    placeholder: "e.g. 2400",
    inputMode: "decimal",
  },
  {
    kind: "packing",
    label: "Packing type",
    placeholder: "e.g. Hessian, HDPE, Carton",
    inputMode: "text",
  },
  {
    kind: "custom",
    label: "Custom field",
    placeholder: "Value",
    inputMode: "text",
  },
];

export interface PartyAddOn {
  id: string;
  kind: AddOnKind;
  label: string;
  value: string;
}

export interface PartyEntry {
  name: string;
  billNo: string;
  baleCount: string;
  baleNumbers: string;
  addOns: PartyAddOn[];
}

export interface DispatchEntry {
  id: string;
  company: string;
  parties: PartyEntry[];
  transport: string;
  lrNo: string;
  date: string;
}

export interface PartyDraft extends PartyEntry {
  rowId: string;
}

export interface DispatchFormState {
  id: string | null;
  company: string;
  parties: PartyDraft[];
  transport: string;
  lrNo: string;
  date: string;
}
