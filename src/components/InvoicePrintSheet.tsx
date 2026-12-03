"use client";

import { useState } from "react";
import {
  INVOICE_LAYOUT,
  type FieldBoxLayout,
  type TableColumnLayout,
} from "@/config/invoiceLayout";
import {
  formatInvoiceMoney,
  formatISODateToDDMMYYYY,
} from "@/lib/invoiceMath";
import type {
  CalibrationSettings,
  CopyType,
  InvoiceLineItem,
  InvoiceRecord,
} from "@/types/invoice";

interface InvoicePrintSheetProps {
  invoice?: InvoiceRecord;
  calibration: CalibrationSettings;
  calibrationMode?: boolean;
  previewScale?: number;
}

function resolvePages(copyType: InvoiceRecord["copyType"]): CopyType[] {
  if (copyType === "All") {
    return ["Original", "Duplicate", "Triplicate"];
  }
  return [copyType];
}

function getCellText(
  item: InvoiceLineItem,
  index: number,
  col: TableColumnLayout
): string {
  switch (col.key) {
    case "srNo":
      return String(index + 1);
    case "date":
      return item.date ? formatISODateToDDMMYYYY(item.date) : "";
    case "description":
      return item.description;
    case "gpNumber":
      return item.gpNumber;
    case "qty":
      return item.qty;
    case "rate":
      return item.rate ? formatInvoiceMoney(Number(item.rate) || 0) : "";
    case "amount":
      return item.amount > 0 ? formatInvoiceMoney(item.amount) : "";
  }
}

function PositionedField({
  box,
  text,
  showGuide,
  guideLabel,
}: {
  box: FieldBoxLayout;
  text: string;
  showGuide?: boolean;
  guideLabel?: string;
}) {
  return (
    <div
      style={{
        position: "absolute",
        left: `${box.x}mm`,
        top: `${box.y}mm`,
        width: `${box.width}mm`,
        minHeight: box.height ? `${box.height}mm` : undefined,
        fontSize: `${box.fontSizePt}pt`,
        textAlign: box.align,
        fontWeight: box.bold ? 700 : 400,
        lineHeight: 1.25,
        fontFamily: "Arial, Helvetica, sans-serif",
        color: "#111827",
        whiteSpace: "pre-wrap",
        wordBreak: "break-word",
        border: showGuide ? "0.3mm dashed #2d7a5e" : "none",
        boxSizing: "border-box",
      }}
    >
      {showGuide ? (
        <span style={{ fontSize: "7pt", color: "#2d7a5e" }}>
          {guideLabel}
        </span>
      ) : (
        text
      )}
    </div>
  );
}

function A4SheetContent({
  invoice,
  copyLabel,
  calibration,
  calibrationMode,
  isPreview,
  templateStatus,
  onTemplateLoad,
  onTemplateError,
}: {
  invoice?: InvoiceRecord;
  copyLabel: CopyType;
  calibration: CalibrationSettings;
  calibrationMode: boolean;
  isPreview: boolean;
  templateStatus: "loading" | "loaded" | "missing";
  onTemplateLoad: () => void;
  onTemplateError: () => void;
}) {
  const { page, copyMarks, fields, table } = INVOICE_LAYOUT;
  const copyBox = copyMarks[copyLabel];

  return (
    <div
      style={{
        position: "relative",
        width: `${page.widthMm}mm`,
        height: `${page.heightMm}mm`,
        overflow: "hidden",
        backgroundColor: isPreview ? "#ffffff" : "transparent",
      }}
    >
      {isPreview && templateStatus !== "missing" && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src="/invoice-template.png"
          alt=""
          onLoad={onTemplateLoad}
          onError={onTemplateError}
          className="no-print pointer-events-none select-none"
          style={{
            position: "absolute",
            inset: 0,
            width: `${page.widthMm}mm`,
            height: `${page.heightMm}mm`,
            objectFit: "fill",
            opacity: templateStatus === "loaded" ? 0.32 : 0,
          }}
        />
      )}

      {isPreview && (
        <div
          className="no-print pointer-events-none"
          style={{
            position: "absolute",
            left: `${page.marginMm}mm`,
            top: `${page.marginMm}mm`,
            right: `${page.marginMm}mm`,
            bottom: `${page.marginMm}mm`,
            border: "0.3mm dashed #cbd5e1",
            boxSizing: "border-box",
          }}
        >
          {templateStatus !== "loaded" && !calibrationMode && (
            <>
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  top: `${table.startY - page.marginMm - 6}mm`,
                  height: "5.5mm",
                  borderTop: "0.25mm solid #e2e8f0",
                  borderBottom: "0.25mm solid #e2e8f0",
                  display: "flex",
                }}
              >
                {table.columns.map((col) => (
                  <div
                    key={`hdr-${col.key}`}
                    style={{
                      position: "absolute",
                      left: `${col.x - page.marginMm}mm`,
                      width: `${col.width}mm`,
                      fontSize: "7.5pt",
                      fontFamily: "Arial, Helvetica, sans-serif",
                      color: "#94a3b8",
                      textAlign: col.align,
                      lineHeight: "5.5mm",
                    }}
                  >
                    {col.label}
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translate(${calibration.offsetXMm}mm, ${calibration.offsetYMm}mm) scale(${calibration.scale})`,
          transformOrigin: "top left",
        }}
      >
        {calibrationMode && (
          <>
            {/* Corner & Center Crosshairs */}
            {[
              { x: 10, y: 10 },
              { x: page.widthMm - 10, y: 10 },
              { x: page.widthMm / 2, y: page.heightMm / 2 },
              { x: 10, y: page.heightMm - 10 },
              { x: page.widthMm - 10, y: page.heightMm - 10 },
            ].map((pt, idx) => (
              <div
                key={idx}
                style={{
                  position: "absolute",
                  left: `${pt.x - 4}mm`,
                  top: `${pt.y - 4}mm`,
                  width: "8mm",
                  height: "8mm",
                  pointerEvents: "none",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    left: "3.9mm",
                    top: 0,
                    width: "0.25mm",
                    height: "8mm",
                    backgroundColor: "#111827",
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    top: "3.9mm",
                    width: "8mm",
                    height: "0.25mm",
                    backgroundColor: "#111827",
                  }}
                />
              </div>
            ))}

            <PositionedField
              box={copyMarks.Original}
              text=""
              showGuide
              guideLabel="Orig"
            />
            <PositionedField
              box={copyMarks.Duplicate}
              text=""
              showGuide
              guideLabel="Dup"
            />
            <PositionedField
              box={copyMarks.Triplicate}
              text=""
              showGuide
              guideLabel="Trip"
            />
            <PositionedField
              box={fields.invoiceNo}
              text=""
              showGuide
              guideLabel="Invoice No"
            />
            <PositionedField
              box={fields.invoiceDate}
              text=""
              showGuide
              guideLabel="Invoice Date"
            />
            <PositionedField
              box={fields.reverseCharges}
              text=""
              showGuide
              guideLabel="Reverse Charges"
            />
            <PositionedField
              box={fields.partyName}
              text=""
              showGuide
              guideLabel="Party Name"
            />
            <PositionedField
              box={fields.partyAddress}
              text=""
              showGuide
              guideLabel="Party Address"
            />
            <PositionedField
              box={fields.amountInWords}
              text=""
              showGuide
              guideLabel="Amount in Words"
            />
            <PositionedField
              box={fields.subTotal}
              text=""
              showGuide
              guideLabel="Total"
            />
            <PositionedField
              box={fields.cgstPercent}
              text=""
              showGuide
              guideLabel="CGST%"
            />
            <PositionedField
              box={fields.cgstAmount}
              text=""
              showGuide
              guideLabel="CGST"
            />
            <PositionedField
              box={fields.sgstPercent}
              text=""
              showGuide
              guideLabel="SGST%"
            />
            <PositionedField
              box={fields.sgstAmount}
              text=""
              showGuide
              guideLabel="SGST"
            />
            <PositionedField
              box={fields.totalAmount}
              text=""
              showGuide
              guideLabel="Grand Total"
            />

            {Array.from({ length: page.maxRows }).map((_, rowIdx) => {
              const rowY = table.startY + rowIdx * table.rowHeight;
              return table.columns.map((col) => (
                <div
                  key={`cal-${rowIdx}-${col.key}`}
                  style={{
                    position: "absolute",
                    left: `${col.x}mm`,
                    top: `${rowY}mm`,
                    width: `${col.width}mm`,
                    height: `${table.rowHeight}mm`,
                    border: "0.2mm solid #64748b",
                    boxSizing: "border-box",
                    fontSize: "6pt",
                    color: "#475569",
                  }}
                >
                  {rowIdx === 0 ? col.label : ""}
                </div>
              ));
            })}
          </>
        )}

        {!calibrationMode && invoice && (
          <>
            <PositionedField box={copyBox} text={copyMarks.markerText} />
            <PositionedField
              box={fields.invoiceNo}
              text={invoice.invoiceNo}
            />
            <PositionedField
              box={fields.invoiceDate}
              text={formatISODateToDDMMYYYY(invoice.invoiceDate)}
            />
            <PositionedField
              box={fields.reverseCharges}
              text={invoice.reverseCharges}
            />
            <PositionedField box={fields.partyName} text={invoice.partyName} />
            <PositionedField
              box={fields.partyAddress}
              text={invoice.partyAddress}
            />

            {invoice.items.slice(0, page.maxRows).map((item, rowIdx) => {
              const rowY = table.startY + rowIdx * table.rowHeight;
              return table.columns.map((col) => (
                <div
                  key={`${item.id}-${col.key}`}
                  style={{
                    position: "absolute",
                    left: `${col.x}mm`,
                    top: `${rowY}mm`,
                    width: `${col.width}mm`,
                    height: `${table.rowHeight}mm`,
                    fontSize: `${table.fontSizePt}pt`,
                    textAlign: col.align,
                    fontWeight: 400,
                    lineHeight: 1.2,
                    fontFamily: "Arial, Helvetica, sans-serif",
                    color: "#111827",
                    overflow: "hidden",
                    whiteSpace: "nowrap",
                    textOverflow: "ellipsis",
                  }}
                >
                  {getCellText(item, rowIdx, col)}
                </div>
              ));
            })}

            <PositionedField
              box={fields.amountInWords}
              text={invoice.amountInWords}
            />
            <PositionedField
              box={fields.subTotal}
              text={formatInvoiceMoney(invoice.subTotal)}
            />
            {invoice.cgstPercent > 0 && (
              <PositionedField
                box={fields.cgstPercent}
                text={`${invoice.cgstPercent}%`}
              />
            )}
            <PositionedField
              box={fields.cgstAmount}
              text={
                invoice.cgstAmount > 0
                  ? formatInvoiceMoney(invoice.cgstAmount)
                  : ""
              }
            />
            {invoice.sgstPercent > 0 && (
              <PositionedField
                box={fields.sgstPercent}
                text={`${invoice.sgstPercent}%`}
              />
            )}
            <PositionedField
              box={fields.sgstAmount}
              text={
                invoice.sgstAmount > 0
                  ? formatInvoiceMoney(invoice.sgstAmount)
                  : ""
              }
            />
            <PositionedField
              box={fields.totalAmount}
              text={formatInvoiceMoney(invoice.totalAmount)}
            />
          </>
        )}
      </div>
    </div>
  );
}

export function InvoicePrintSheet({
  invoice,
  calibration,
  calibrationMode = false,
  previewScale = 0.56,
}: InvoicePrintSheetProps) {
  const [templateStatus, setTemplateStatus] = useState<
    "loading" | "loaded" | "missing"
  >("loading");
  const pages: CopyType[] =
    calibrationMode || !invoice
      ? ["Original"]
      : resolvePages(invoice.copyType);

  const scaledW = `${INVOICE_LAYOUT.page.widthMm * previewScale}mm`;
  const scaledH = `${INVOICE_LAYOUT.page.heightMm * previewScale}mm`;

  return (
    <>
      {/* On-screen Live Preview */}
      <div className="no-print space-y-4">
        {templateStatus === "missing" && (
          <div className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-md px-3.5 py-2.5">
            Template image not found at{" "}
            <code className="font-mono">/public/invoice-template.png</code>.
            Showing A4 10 mm page margin guides until you upload your scan.
          </div>
        )}

        <div className="space-y-4 overflow-x-auto bg-slate-50 border border-slate-200 rounded-md p-4">
          {pages.map((copyLabel) => (
            <div key={`preview-${copyLabel}`} className="space-y-1.5">
              {pages.length > 1 && (
                <p className="text-xs font-medium text-slate-600">
                  Page: {copyLabel}
                </p>
              )}
              <div
                className="border border-slate-300 shadow-sm bg-white mx-auto"
                style={{ width: scaledW, height: scaledH, overflow: "hidden" }}
              >
                <div
                  style={{
                    transform: `scale(${previewScale})`,
                    transformOrigin: "top left",
                  }}
                >
                  <A4SheetContent
                    invoice={invoice}
                    copyLabel={copyLabel}
                    calibration={calibration}
                    calibrationMode={calibrationMode}
                    isPreview
                    templateStatus={templateStatus}
                    onTemplateLoad={() => setTemplateStatus("loaded")}
                    onTemplateError={() => setTemplateStatus("missing")}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Exact 1:1 A4 Print Output */}
      <div className="invoice-print-only">
        {pages.map((copyLabel, idx) => (
          <div
            key={`print-${copyLabel}`}
            className={`invoice-print-page ${
              idx < pages.length - 1 ? "invoice-print-page-break" : ""
            }`}
          >
            <A4SheetContent
              invoice={invoice}
              copyLabel={copyLabel}
              calibration={calibration}
              calibrationMode={calibrationMode}
              isPreview={false}
              templateStatus={templateStatus}
              onTemplateLoad={() => setTemplateStatus("loaded")}
              onTemplateError={() => setTemplateStatus("missing")}
            />
          </div>
        ))}
      </div>
    </>
  );
}
