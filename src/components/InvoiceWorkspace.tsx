"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import { calcInvoiceTotals, formatInvoiceMoney } from "@/lib/invoiceMath";
import {
  calibrationStorage,
  companyStorage,
  dispatchStorage,
  findCompanyByName,
  getCombinedPartySuggestions,
  getPartyAddressLookup,
  invoiceStorage,
} from "@/lib/storage";
import {
  buildInvoiceWhatsAppMessage,
  buildWhatsAppUrl,
} from "@/lib/whatsapp";
import type {
  CopySelection,
  InvoiceLineItem,
  InvoiceRecord,
} from "@/types/invoice";
import { AutocompleteInput } from "./AutocompleteInput";
import { InvoiceLineItems } from "./InvoiceLineItems";
import { InvoicePrintSheet } from "./InvoicePrintSheet";
import { SavedInvoicesList } from "./SavedInvoicesList";

let invCounter = 0;
function createUniqueId(): string {
  invCounter += 1;
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `inv-${Date.now()}-${invCounter}`;
}

function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function createEmptyItem(dateStr: string): InvoiceLineItem {
  return {
    id: createUniqueId(),
    date: dateStr,
    description: "",
    gpNumber: "",
    qty: "",
    rate: "",
    amount: 0,
  };
}

const COPY_OPTIONS: { value: CopySelection; label: string }[] = [
  { value: "Original", label: "Original" },
  { value: "Duplicate", label: "Duplicate" },
  { value: "Triplicate", label: "Triplicate" },
  { value: "All", label: "All three (3 pages)" },
];

const emptySubscribe = () => () => {};

export function InvoiceWorkspace() {
  const savedInvoices = useSyncExternalStore(
    (listener) => invoiceStorage.subscribe(listener),
    () => invoiceStorage.listInvoices(),
    () => invoiceStorage.getServerSnapshot()
  );

  const dispatches = useSyncExternalStore(
    (listener) => dispatchStorage.subscribe(listener),
    () => dispatchStorage.listEntries(),
    () => dispatchStorage.getServerSnapshot()
  );

  const calibration = useSyncExternalStore(
    (listener) => calibrationStorage.subscribe(listener),
    () => calibrationStorage.getCalibration(),
    () => calibrationStorage.getServerSnapshot()
  );

  const companies = useSyncExternalStore(
    (listener) => companyStorage.subscribe(listener),
    () => companyStorage.listCompanies(),
    () => companyStorage.getServerSnapshot()
  );

  const clientToday = useSyncExternalStore(
    emptySubscribe,
    () => getTodayISO(),
    () => ""
  );

  const [id, setId] = useState<string | null>(null);
  const [invoiceNo, setInvoiceNo] = useState("");
  const [invoiceDate, setInvoiceDate] = useState("");
  const [reverseCharges, setReverseCharges] = useState<"Yes" | "No">("Yes");
  const [partyName, setPartyName] = useState("");
  const [partyPhone, setPartyPhone] = useState("");
  const [partyAddress, setPartyAddress] = useState("");
  const [items, setItems] = useState<InvoiceLineItem[]>(() => [
    createEmptyItem(""),
  ]);
  const [cgstText, setCgstText] = useState("0");
  const [sgstText, setSgstText] = useState("0");
  const [customWords, setCustomWords] = useState("");
  const [wordsEdited, setWordsEdited] = useState(false);
  const [copyType, setCopyType] = useState<CopySelection>("Original");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const effectiveDate = invoiceDate || clientToday;

  const partySuggestions = useMemo(
    () => getCombinedPartySuggestions(dispatches, savedInvoices),
    [dispatches, savedInvoices]
  );

  const partyAddressMap = useMemo(
    () => getPartyAddressLookup(savedInvoices),
    [savedInvoices]
  );

  const cgstPercent = Number(cgstText) || 0;
  const sgstPercent = Number(sgstText) || 0;
  const totals = useMemo(
    () => calcInvoiceTotals(items, cgstPercent, sgstPercent),
    [items, cgstPercent, sgstPercent]
  );

  const effectiveWords = wordsEdited ? customWords : totals.autoAmountInWords;

  const liveRecord: InvoiceRecord = useMemo(
    () => ({
      id: id ?? "draft",
      invoiceNo: invoiceNo.trim(),
      invoiceDate: effectiveDate,
      reverseCharges,
      partyName: partyName.trim(),
      partyPhone: partyPhone.trim() || undefined,
      partyAddress: partyAddress.trim(),
      items: items.map((item) => ({
        ...item,
        date: item.date || effectiveDate,
      })),
      cgstPercent,
      sgstPercent,
      subTotal: totals.subTotal,
      cgstAmount: totals.cgstAmount,
      sgstAmount: totals.sgstAmount,
      totalAmount: totals.totalAmount,
      amountInWords: effectiveWords,
      amountInWordsEdited: wordsEdited,
      copyType,
      updatedAt: new Date().toISOString(),
    }),
    [
      id,
      invoiceNo,
      effectiveDate,
      reverseCharges,
      partyName,
      partyPhone,
      partyAddress,
      items,
      cgstPercent,
      sgstPercent,
      totals,
      effectiveWords,
      wordsEdited,
      copyType,
    ]
  );

  const handlePartyNameChange = (nextName: string) => {
    setPartyName(nextName);
    const key = nextName.trim().toLowerCase();
    const knownAddress = partyAddressMap[key];
    if (knownAddress && !partyAddress.trim()) {
      setPartyAddress(knownAddress);
    }
    if (!partyPhone.trim()) {
      const matchedInv = savedInvoices.find(
        (inv) => inv.partyName.trim().toLowerCase() === key && inv.partyPhone
      );
      const matchedComp = findCompanyByName(companies, nextName);
      const knownPhone = matchedInv?.partyPhone ?? matchedComp?.phone ?? "";
      if (knownPhone) {
        setPartyPhone(knownPhone.replace(/\D/g, "").slice(0, 10));
      }
    }
  };

  const handleSave = (): InvoiceRecord | null => {
    if (!invoiceNo.trim()) {
      setErrorMsg("Invoice number is required.");
      setStatusMsg(null);
      return null;
    }
    if (!partyName.trim()) {
      setErrorMsg("Party name is required.");
      setStatusMsg(null);
      return null;
    }

    const recordId = id ?? createUniqueId();
    const record: InvoiceRecord = {
      ...liveRecord,
      id: recordId,
      updatedAt: new Date().toISOString(),
    };
    invoiceStorage.saveInvoice(record);
    setId(recordId);
    setErrorMsg(null);
    setStatusMsg("Invoice saved.");
    return record;
  };

  const handleSendWhatsApp = () => {
    const url = buildWhatsAppUrl(
      partyPhone,
      buildInvoiceWhatsAppMessage(liveRecord)
    );
    if (!url) {
      setErrorMsg("Enter a 10-digit WhatsApp / Phone number to send on WhatsApp.");
      setStatusMsg(null);
      return;
    }
    setErrorMsg(null);
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handlePrint = () => {
    const saved = handleSave();
    if (!saved) return;
    setTimeout(() => {
      window.print();
    }, 50);
  };

  const handleClear = () => {
    const today = getTodayISO();
    setId(null);
    setInvoiceNo("");
    setInvoiceDate(today);
    setReverseCharges("Yes");
    setPartyName("");
    setPartyPhone("");
    setPartyAddress("");
    setItems([createEmptyItem(today)]);
    setCgstText("0");
    setSgstText("0");
    setCustomWords("");
    setWordsEdited(false);
    setCopyType("Original");
    setErrorMsg(null);
    setStatusMsg(null);
  };

  const handleLoadInvoice = (inv: InvoiceRecord) => {
    setId(inv.id);
    setInvoiceNo(inv.invoiceNo);
    setInvoiceDate(inv.invoiceDate);
    setReverseCharges(inv.reverseCharges);
    setPartyName(inv.partyName);
    setPartyPhone(inv.partyPhone ?? "");
    setPartyAddress(inv.partyAddress);
    setItems(
      inv.items.length > 0
        ? inv.items.map((it) => ({ ...it }))
        : [createEmptyItem(inv.invoiceDate)]
    );
    setCgstText(String(inv.cgstPercent));
    setSgstText(String(inv.sgstPercent));
    setCustomWords(inv.amountInWords);
    setWordsEdited(Boolean(inv.amountInWordsEdited));
    setCopyType(inv.copyType);
    setErrorMsg(null);
    setStatusMsg(`Loaded invoice #${inv.invoiceNo}.`);
  };

  const handleDeleteInvoice = (targetId: string) => {
    invoiceStorage.deleteInvoice(targetId);
    if (id === targetId) {
      setId(null);
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSave();
        }}
        noValidate
        className="no-print xl:col-span-6 space-y-6"
      >
        <section className="border border-slate-200 rounded-md bg-white p-4 sm:p-5 space-y-4">
          <div className="pb-2 border-b border-slate-100">
            <h2 className="text-base font-semibold text-slate-900">
              Invoice details
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="invoice-no"
                className="block text-sm font-medium text-slate-800 mb-1.5"
              >
                Invoice number<span className="text-red-600 ml-1">*</span>
              </label>
              <input
                id="invoice-no"
                type="text"
                value={invoiceNo}
                placeholder="e.g. URW/26-27/01"
                onChange={(e) => setInvoiceNo(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d7a5e]/20 focus:border-[#2d7a5e]"
              />
            </div>

            <div>
              <label
                htmlFor="invoice-date"
                className="block text-sm font-medium text-slate-800 mb-1.5"
              >
                Invoice date
              </label>
              <input
                id="invoice-date"
                type="date"
                value={effectiveDate}
                onChange={(e) => setInvoiceDate(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d7a5e]/20 focus:border-[#2d7a5e]"
              />
            </div>

            <div>
              <label
                htmlFor="reverse-charges"
                className="block text-sm font-medium text-slate-800 mb-1.5"
              >
                Reverse charges
              </label>
              <select
                id="reverse-charges"
                value={reverseCharges}
                onChange={(e) =>
                  setReverseCharges(e.target.value === "No" ? "No" : "Yes")
                }
                className="w-full min-h-[44px] px-3 py-2.5 text-base sm:text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d7a5e]/20 focus:border-[#2d7a5e]"
              >
                <option value="Yes">Yes</option>
                <option value="No">No</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
            <div className="sm:col-span-7">
              <AutocompleteInput
                label="Party name"
                value={partyName}
                onChange={handlePartyNameChange}
                suggestions={partySuggestions}
                placeholder="Receiver party name"
                required
              />
            </div>

            <div className="sm:col-span-5">
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="party-phone"
                  className="block text-sm font-medium text-slate-800"
                >
                  WhatsApp / Phone
                </label>
                <span className="text-xs text-slate-500 tabular-nums">
                  {partyPhone.length}/10
                </span>
              </div>
              <input
                id="party-phone"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={partyPhone}
                placeholder="10-digit number"
                onChange={(e) =>
                  setPartyPhone(e.target.value.replace(/\D/g, "").slice(0, 10))
                }
                className="w-full min-h-[46px] px-3.5 py-2.5 text-base bg-white border border-slate-300 rounded-md tabular-nums focus:outline-none focus:ring-2 focus:ring-[#2d7a5e]/20 focus:border-[#2d7a5e]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="party-address"
              className="block text-sm font-medium text-slate-800 mb-1.5"
            >
              Party address
            </label>
            <textarea
              id="party-address"
              rows={2}
              value={partyAddress}
              placeholder="Party billing address"
              onChange={(e) => setPartyAddress(e.target.value)}
              className="w-full px-3.5 py-2.5 text-base sm:text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d7a5e]/20 focus:border-[#2d7a5e]"
            />
          </div>
        </section>

        <InvoiceLineItems
          items={items}
          onChange={setItems}
          createId={createUniqueId}
          defaultDate={effectiveDate}
        />

        <section className="border border-slate-200 rounded-md bg-white p-4 sm:p-5 space-y-4">
          <div className="pb-2 border-b border-slate-100">
            <h2 className="text-base font-semibold text-slate-900">
              Totals and copy type
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
            <div>
              <p className="text-xs text-slate-500">Total</p>
              <p className="mt-1 min-h-[42px] px-3 py-2 bg-slate-50 border border-slate-200 rounded-md font-semibold text-slate-900 flex items-center tabular-nums">
                {formatInvoiceMoney(totals.subTotal)}
              </p>
            </div>

            <div>
              <label
                htmlFor="cgst-pct"
                className="block text-xs text-slate-600 mb-1"
              >
                CGST % ({formatInvoiceMoney(totals.cgstAmount)})
              </label>
              <input
                id="cgst-pct"
                type="number"
                min="0"
                step="any"
                value={cgstText}
                onChange={(e) => setCgstText(e.target.value)}
                className="w-full min-h-[42px] px-3 py-2 text-sm bg-white border border-slate-300 rounded-md tabular-nums focus:outline-none focus:ring-2 focus:ring-[#2d7a5e]/20 focus:border-[#2d7a5e]"
              />
            </div>

            <div>
              <label
                htmlFor="sgst-pct"
                className="block text-xs text-slate-600 mb-1"
              >
                SGST % ({formatInvoiceMoney(totals.sgstAmount)})
              </label>
              <input
                id="sgst-pct"
                type="number"
                min="0"
                step="any"
                value={sgstText}
                onChange={(e) => setSgstText(e.target.value)}
                className="w-full min-h-[42px] px-3 py-2 text-sm bg-white border border-slate-300 rounded-md tabular-nums focus:outline-none focus:ring-2 focus:ring-[#2d7a5e]/20 focus:border-[#2d7a5e]"
              />
            </div>

            <div>
              <p className="text-xs text-slate-600">Total amount</p>
              <p className="mt-1 min-h-[42px] px-3 py-2 bg-[#2d7a5e]/5 border border-[#2d7a5e]/30 rounded-md font-semibold text-[#2d7a5e] flex items-center tabular-nums">
                {formatInvoiceMoney(totals.totalAmount)}
              </p>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label
                htmlFor="amount-words"
                className="block text-sm font-medium text-slate-800"
              >
                Amount in words
              </label>
              {wordsEdited && (
                <button
                  type="button"
                  onClick={() => {
                    setWordsEdited(false);
                    setCustomWords("");
                  }}
                  className="text-xs font-medium text-[#2d7a5e] hover:underline"
                >
                  Reset auto words
                </button>
              )}
            </div>
            <input
              id="amount-words"
              type="text"
              value={effectiveWords}
              onChange={(e) => {
                setCustomWords(e.target.value);
                setWordsEdited(true);
              }}
              className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d7a5e]/20 focus:border-[#2d7a5e]"
            />
          </div>

          <div>
            <span className="block text-sm font-medium text-slate-800 mb-2">
              Copy type
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {COPY_OPTIONS.map((opt) => {
                const selected = copyType === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setCopyType(opt.value)}
                    className={`min-h-[42px] px-3 py-2 text-xs font-semibold border rounded-md transition-colors ${
                      selected
                        ? "bg-[#2d7a5e] text-white border-[#2d7a5e]"
                        : "bg-white text-slate-700 border-slate-300 hover:border-[#2d7a5e]"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {errorMsg && (
          <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3.5 py-2.5">
            {errorMsg}
          </p>
        )}

        {statusMsg && (
          <p
            role="status"
            className="text-sm font-medium text-[#2d7a5e] bg-[#2d7a5e]/5 border border-[#2d7a5e]/20 rounded-md px-3.5 py-2.5"
          >
            {statusMsg}
          </p>
        )}

        <div className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-md p-3 flex flex-wrap items-center justify-between gap-2">
          <span>
            Print dialog settings: set Scale to <strong>100%</strong>, Margins
            to <strong>None</strong>, and turn{" "}
            <strong>Headers and footers</strong> off.
          </span>
          <Link
            href="/calibration"
            className="font-medium text-[#2d7a5e] hover:underline"
          >
            Calibrate printer
          </Link>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            className="min-h-[46px] px-5 py-2.5 text-sm font-semibold text-white bg-[#2d7a5e] hover:bg-[#23614a] rounded-md transition-colors"
          >
            Save invoice
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="min-h-[46px] px-5 py-2.5 text-sm font-semibold text-[#2c3a40] bg-white border border-slate-300 hover:border-[#2d7a5e] hover:text-[#2d7a5e] rounded-md transition-colors"
          >
            Print
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="min-h-[46px] px-5 py-2.5 text-sm font-semibold text-[#2c3a40] bg-white border border-slate-300 hover:border-[#2d7a5e] hover:text-[#2d7a5e] rounded-md transition-colors"
          >
            Download PDF
          </button>

          <button
            type="button"
            onClick={handleSendWhatsApp}
            className="min-h-[46px] px-5 py-2.5 text-sm font-semibold text-[#2d7a5e] bg-white border border-[#2d7a5e] hover:bg-[#2d7a5e] hover:text-white rounded-md transition-colors"
          >
            Send on WhatsApp
          </button>

          <button
            type="button"
            onClick={handleClear}
            className="min-h-[46px] px-4 py-2.5 text-sm font-medium text-slate-600 bg-white border border-slate-200 hover:border-slate-300 hover:text-slate-900 rounded-md transition-colors sm:ml-auto"
          >
            Clear
          </button>
        </div>
      </form>

      <div className="xl:col-span-6 space-y-6">
        <div className="no-print flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-900">
            Live A4 Template Preview
          </h2>
          <span className="text-xs text-slate-500 tabular-nums">
            Offset X: {calibration.offsetXMm} mm | Y: {calibration.offsetYMm}{" "}
            mm | Scale: {calibration.scale}
          </span>
        </div>

        <InvoicePrintSheet invoice={liveRecord} calibration={calibration} />

        <SavedInvoicesList
          invoices={savedInvoices}
          activeId={id}
          onLoad={handleLoadInvoice}
          onDelete={handleDeleteInvoice}
        />
      </div>
    </div>
  );
}
