import { parseBaleNumbers } from "@/lib/bales";
import {
  formatInvoiceMoney,
  formatISODateToDDMMYYYY,
} from "@/lib/invoiceMath";
import type { CompanyProfile } from "@/types/company";
import type { DispatchEntry } from "@/types/dispatch";
import type { InvoiceRecord } from "@/types/invoice";

export function normalizeIndianWhatsAppNumber(rawPhone: string): string | null {
  const digits = rawPhone.replace(/\D/g, "");
  if (digits.length === 10) {
    return `91${digits}`;
  }
  if (digits.length === 12 && digits.startsWith("91")) {
    return digits;
  }
  return null;
}

export function buildLoadingWhatsAppMessage(
  entry: DispatchEntry,
  companyProfile?: CompanyProfile
): string {
  const lines: string[] = [
    "*UJWALA ROADWAYS - Loading Summary*",
    `Date: ${entry.date || "-"} | LR No: ${entry.lrNo || "-"}`,
  ];

  if (entry.transport) {
    lines.push(`Transport: ${entry.transport}`);
  }

  lines.push(`Company: ${entry.company}`);
  if (companyProfile?.gstId) {
    lines.push(`GST ID: ${companyProfile.gstId}`);
  }

  lines.push("");
  lines.push("*Parties:*");

  entry.parties.forEach((party, idx) => {
    const count =
      party.baleCount.trim() ||
      (parseBaleNumbers(party.baleNumbers).estimatedCount !== null
        ? String(parseBaleNumbers(party.baleNumbers).estimatedCount)
        : "-");
    lines.push(
      `${idx + 1}. ${party.name} | Bill No: ${party.billNo} | Bales: ${count}`
    );
    if (party.baleNumbers) {
      lines.push(`   Bale Nos: ${party.baleNumbers}`);
    }
    const visibleAddOns = party.addOns.filter(
      (a) => a.value.trim() || a.label.trim()
    );
    for (const addon of visibleAddOns) {
      lines.push(`   ${addon.label || "Note"}: ${addon.value || "-"}`);
    }
  });

  lines.push("");
  lines.push("Contact: +91 7715939937 | ujwalaroadways26@gmail.com");
  return lines.join("\n");
}

export function buildInvoiceWhatsAppMessage(invoice: InvoiceRecord): string {
  const lines: string[] = [
    "*UJWALA ROADWAYS - GST Tax Invoice*",
    `Invoice No: ${invoice.invoiceNo || "-"} | Date: ${formatISODateToDDMMYYYY(
      invoice.invoiceDate
    )}`,
    `Party: ${invoice.partyName || "-"}`,
  ];

  if (invoice.partyAddress) {
    lines.push(`Address: ${invoice.partyAddress}`);
  }

  lines.push("");
  lines.push("*Items:*");

  invoice.items.forEach((item, idx) => {
    if (!item.description && !item.gpNumber && item.amount <= 0) return;
    lines.push(
      `${idx + 1}. ${item.description || "Freight"}${
        item.gpNumber ? ` (GP ${item.gpNumber})` : ""
      }: ${item.qty || "0"} x ${item.rate || "0"} = Rs ${formatInvoiceMoney(
        item.amount
      )}`
    );
  });

  lines.push("");
  lines.push(`Sub Total: Rs ${formatInvoiceMoney(invoice.subTotal)}`);
  if (invoice.cgstAmount > 0) {
    lines.push(
      `CGST (${invoice.cgstPercent}%): Rs ${formatInvoiceMoney(
        invoice.cgstAmount
      )}`
    );
  }
  if (invoice.sgstAmount > 0) {
    lines.push(
      `SGST (${invoice.sgstPercent}%): Rs ${formatInvoiceMoney(
        invoice.sgstAmount
      )}`
    );
  }
  lines.push(`*Total Amount: Rs ${formatInvoiceMoney(invoice.totalAmount)}*`);
  if (invoice.amountInWords) {
    lines.push(invoice.amountInWords);
  }
  lines.push("");
  lines.push("Contact: +91 7715939937 | ujwalaroadways26@gmail.com");

  return lines.join("\n");
}

export function buildWhatsAppUrl(
  rawPhone: string,
  message: string
): string | null {
  const normalized = normalizeIndianWhatsAppNumber(rawPhone);
  if (!normalized) return null;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}
