import assert from "node:assert/strict";
import test from "node:test";
import { extractDocumentFields, scoreRotationOcr } from "./extractor.ts";
import type { OcrLine, OcrResult, OcrWord } from "../types/ocr.ts";

function makeLine(
  y: number,
  segments: { x: number; text: string }[]
): OcrLine {
  const words: OcrWord[] = [];
  for (const seg of segments) {
    const parts = seg.text.split(/\s+/).filter(Boolean);
    let cursorX = seg.x;
    for (const part of parts) {
      const wWidth = Math.max(18, part.length * 9);
      words.push({
        text: part,
        confidence: 92,
        bbox: { x0: cursorX, y0: y, x1: cursorX + wWidth, y1: y + 18 },
      });
      cursorX += wWidth + 6;
    }
  }
  return {
    text: words.map((w) => w.text).join(" "),
    words,
    bbox: {
      x0: words[0]?.bbox.x0 ?? 0,
      y0: y,
      x1: words[words.length - 1]?.bbox.x1 ?? 0,
      y1: y + 18,
    },
  };
}

function buildOcr(lines: OcrLine[]): OcrResult {
  return {
    text: lines.map((l) => l.text).join("\n"),
    words: lines.flatMap((l) => l.words),
    lines,
    width: 1000,
    height: 1400,
  };
}

test("Linden Textiles Delivery Challan extraction and two-check verification", () => {
  const lines: OcrLine[] = [
    makeLine(20, [{ x: 240, text: "LINDEN TEXTILES PVT LTD" }]),
    makeLine(45, [{ x: 280, text: "GSTIN: 27AAACL1234F1Z5" }]),
    makeLine(70, [{ x: 300, text: "Delivery Challan (Job Work)" }]),
    makeLine(110, [
      { x: 40, text: "Name : R. Manilal" },
      { x: 520, text: "Delivery Challan No. S-3513" },
    ]),
    makeLine(140, [
      { x: 40, text: "Main Transport: Ujwala Roadways" },
      { x: 520, text: "Date : 05/11/2026" },
    ]),
    makeLine(170, [{ x: 40, text: "Vehicle no. MH05GA6458" }]),
    makeLine(220, [
      { x: 30, text: "Sr" },
      { x: 90, text: "Bale No" },
      { x: 190, text: "Pcs" },
      { x: 270, text: "Kgs" },
      { x: 360, text: "Meters" },
      { x: 470, text: "Merchant" },
      { x: 600, text: "Lot No" },
    ]),
    makeLine(250, [
      { x: 30, text: "1" },
      { x: 90, text: "13221" },
      { x: 190, text: "24" },
      { x: 270, text: "45.5" },
      { x: 360, text: "320" },
      { x: 470, text: "Apex Traders" },
      { x: 600, text: "L-10" },
    ]),
    makeLine(280, [
      { x: 30, text: "2" },
      { x: 90, text: "13222" },
      { x: 190, text: "26" },
      { x: 270, text: "54.5" },
      { x: 360, text: "380" },
      { x: 470, text: "Apex Traders" },
      { x: 600, text: "L-11" },
    ]),
    makeLine(320, [
      { x: 30, text: "Total 2" },
      { x: 190, text: "50" },
      { x: 270, text: "100" },
      { x: 360, text: "700" },
    ]),
  ];

  const out = extractDocumentFields(buildOcr(lines));
  assert.equal(out.company.value, "LINDEN TEXTILES PVT LTD");
  assert.equal(out.partyName.value, "R. Manilal");
  assert.equal(out.challanNo.value, "S-3513");
  assert.equal(out.gpNo.value, "");
  assert.equal(out.date.value, "05/11/2026");
  assert.equal(out.gstin.value, "27AAACL1234F1Z5");
  assert.equal(out.vehicleNo.value, "MH05GA6458");
  assert.equal(out.rows.length, 2);
  assert.equal(out.baleNumbers.value, "13221, 13222");
  assert.deepEqual(out.merchantNames, ["Apex Traders"]);
  assert.equal(out.printedTotals.bales, 2);
  assert.equal(out.printedTotals.pcs, 50);
  assert.equal(out.printedTotals.kg, 100);
  assert.equal(out.printedTotals.meters, 700);
  assert.equal(out.crossCheck.verified, true);
});

test("Pioneer Dyeing Despatch Challan and mismatch flagging", () => {
  const lines: OcrLine[] = [
    makeLine(20, [{ x: 200, text: "PIONEER DYEING HOUSE" }]),
    makeLine(50, [{ x: 240, text: "27AABCP9988K1Z2" }]),
    makeLine(100, [
      { x: 40, text: "PARTY:- Navsari Cotton" },
      { x: 520, text: "CHALLAN NO:- 59234" },
    ]),
    makeLine(130, [{ x: 520, text: "DATE:- 20/11/2026" }]),
    makeLine(190, [
      { x: 40, text: "Bale No" },
      { x: 150, text: "Lot No" },
      { x: 260, text: "Quality" },
      { x: 390, text: "Merchant" },
      { x: 520, text: "Pcs" },
      { x: 610, text: "Mtrs" },
      { x: 700, text: "Kg" },
    ]),
    makeLine(220, [
      { x: 40, text: "13289" },
      { x: 150, text: "88" },
      { x: 260, text: "Poplin" },
      { x: 390, text: "Surya" },
      { x: 520, text: "30" },
      { x: 610, text: "410" },
      { x: 700, text: "0" },
    ]),
    makeLine(250, [
      { x: 40, text: "13290" },
      { x: 150, text: "88" },
      { x: 260, text: "Poplin" },
      { x: 390, text: "Surya" },
      { x: 520, text: "20" },
      { x: 610, text: "290" },
      { x: 700, text: "0" },
    ]),
    // Printed total bales says 3 (mismatch with 2 rows) and Pcs says 55 (mismatch with 50)
    makeLine(300, [
      { x: 40, text: "TOTAL BALES:- 3" },
      { x: 520, text: "55" },
      { x: 610, text: "700" },
    ]),
  ];

  const out = extractDocumentFields(buildOcr(lines));
  assert.equal(out.company.value, "PIONEER DYEING HOUSE");
  assert.equal(out.partyName.value, "Navsari Cotton");
  assert.equal(out.challanNo.value, "59234");
  assert.equal(out.date.value, "20/11/2026");
  assert.equal(out.printedTotals.kg, undefined);
  assert.equal(out.crossCheck.verified, false);
  assert.equal(out.crossCheck.failureReasons.length, 2);
});

test("Rotation scorer favors upright text with recognizable keywords", () => {
  const upright = buildOcr([
    makeLine(20, [{ x: 40, text: "Delivery Challan No. S-3513" }]),
    makeLine(50, [{ x: 40, text: "Party: R. Manilal Date: 05/11/2026" }]),
    makeLine(80, [{ x: 40, text: "Bale No Pcs Meters Kg" }]),
  ]);
  const sidewaysNoise = buildOcr([
    makeLine(20, [{ x: 40, text: "x z q 1 9 8" }]),
  ]);

  assert.ok(scoreRotationOcr(upright) > scoreRotationOcr(sidewaysNoise));
});

test("Gate Pass extraction with OCR digit noise and below-label value", () => {
  const lines: OcrLine[] = [
    makeLine(20, [{ x: 200, text: "MAHESH TEXTILES" }]),
    makeLine(60, [{ x: 40, text: "M/s" }]),
    makeLine(84, [{ x: 40, text: "S.R. Fab" }]),
    makeLine(115, [
      { x: 40, text: "Challan No: DC-1O4" },
      { x: 420, text: "G.P. No: l5S2" },
    ]),
    makeLine(150, [{ x: 40, text: "Dated 04/12/2026" }]),
    makeLine(200, [
      { x: 40, text: "Bale No" },
      { x: 180, text: "Pcs" },
      { x: 300, text: "Meters" },
    ]),
    makeLine(230, [
      { x: 40, text: "l322O" },
      { x: 180, text: "lO" },
      { x: 300, text: "25O" },
    ]),
    makeLine(270, [
      { x: 40, text: "Total 1" },
      { x: 180, text: "10" },
      { x: 300, text: "250" },
    ]),
  ];

  const out = extractDocumentFields(buildOcr(lines));
  assert.equal(out.company.value, "MAHESH TEXTILES");
  assert.equal(out.partyName.value, "S.R. Fab");
  assert.equal(out.gpNo.value, "1552");
  assert.equal(out.date.value, "04/12/2026");
  assert.equal(out.rows.length, 1);
  assert.equal(out.rows[0].baleNo, "13220");
  assert.equal(out.rows[0].pcs, 10);
  assert.equal(out.rows[0].meters, 250);
  assert.equal(out.crossCheck.verified, true);
});
