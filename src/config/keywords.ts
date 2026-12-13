export interface LanguageOption {
  code: string;
  label: string;
  enabled: boolean;
}

export const OCR_LANGUAGES: LanguageOption[] = [
  { code: "eng", label: "English", enabled: true },
  { code: "hin", label: "Hindi (add traineddata later)", enabled: false },
  { code: "mar", label: "Marathi (add traineddata later)", enabled: false },
];

export const KEYWORD_CONFIG = {
  partyName: [
    "party name",
    "party",
    "buyer",
    "consignee",
    "delivery to",
    "ship to",
    "bill to",
    "customer",
    "m/s",
    "name",
    "to",
  ],
  challanNo: [
    "delivery challan no",
    "challan number",
    "challan no",
    "chalan no",
    "ch no",
    "dc no",
    "delivery challan",
    "challan",
  ],
  gpNo: [
    "gate pass no",
    "gate pass number",
    "gate pass",
    "gp no",
    "g p no",
  ],
  totalQuantity: [
    "total bales",
    "total quantity",
    "total qty",
    "grand total",
    "total pcs",
    "total meters",
    "total mtrs",
    "total kgs",
    "total kg",
    "total",
  ],
  date: ["dated", "date", "dt"],
  transport: [
    "main transport",
    "local transport",
    "transport",
    "lorry no",
    "vehicle no",
  ],
  documentTitlesToSkipAsSender: [
    "delivery challan",
    "despatch challan",
    "dispatch challan",
    "job work",
    "tax invoice",
    "gate pass",
    "original",
    "duplicate",
    "triplicate",
  ],
  tableHeaders: {
    srNo: ["sr no", "s no", "sno", "sr"],
    baleNo: ["bale no", "bales no", "bale"],
    pcs: ["pcs", "pieces", "qty", "quantity", "nos"],
    meters: ["meters", "mtrs", "meter", "mtr"],
    kg: ["kgs", "kg", "weight", "wt"],
    lotNo: ["lot no", "lot"],
    quality: ["quality", "description", "item"],
    merchant: ["merchant"],
    lrNo: ["lr no", "lr"],
    party: ["party"],
    gstNo: ["gst no", "gstin"],
  },
} as const;
