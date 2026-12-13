import assert from "node:assert/strict";
import test from "node:test";
import {
  buildDailyPendingSeries,
  calcDashboardSummary,
  calcEntryPending,
  calcEntryTotalBilled,
  calcExtraChargesTotal,
  deriveDueStatus,
  formatINR,
  formatINRCompactLabel,
} from "./money.ts";
import type { DueEntry } from "../types/due.ts";

const sampleEntries: DueEntry[] = [
  {
    id: "1",
    company: "Mahesh Textiles",
    partyName: "R. Manilal",
    billNo: "3816",
    date: "2026-12-02",
    freightAmount: 18500,
    extraCharges: [
      { id: "c1", label: "Unloading", amount: 1200 },
      { id: "c2", label: "Detention", amount: 800 },
    ],
    amountPaid: 5000,
    payments: [{ id: "p1", amount: 5000, date: "2026-12-03" }],
    status: "Part paid",
  },
  {
    id: "2",
    company: "S.R. Fab",
    partyName: "Navsari Cotton",
    billNo: "3844",
    date: "2026-12-02",
    freightAmount: 120000,
    extraCharges: [{ id: "c3", label: "Hamali", amount: 2500 }],
    amountPaid: 0,
    payments: [],
    status: "Pending",
  },
  {
    id: "3",
    company: "Lobson Fabrics",
    partyName: "R. Manilal",
    billNo: "3826",
    date: "2026-12-01",
    freightAmount: 14000,
    extraCharges: [],
    amountPaid: 14000,
    payments: [{ id: "p2", amount: 14000, date: "2026-12-01" }],
    status: "Paid",
  },
];

test("extra charges, billed, and pending math", () => {
  assert.equal(calcExtraChargesTotal(sampleEntries[0].extraCharges), 2000);
  assert.equal(calcEntryTotalBilled(sampleEntries[0]), 20500);
  assert.equal(calcEntryPending(sampleEntries[0]), 15500);
  assert.equal(calcEntryPending(sampleEntries[2]), 0);
});

test("status derivation transitions automatically", () => {
  assert.equal(deriveDueStatus(10000, [], 0), "Pending");
  assert.equal(
    deriveDueStatus(10000, [{ id: "x", label: "Unloading", amount: 500 }], 2500),
    "Part paid"
  );
  assert.equal(
    deriveDueStatus(10000, [{ id: "x", label: "Unloading", amount: 500 }], 10500),
    "Paid"
  );
});

test("dashboard summary totals and open bills count", () => {
  const summary = calcDashboardSummary(sampleEntries);
  assert.equal(summary.totalFreight, 152500);
  assert.equal(summary.totalExtraCharges, 4500);
  assert.equal(summary.totalBilled, 157000);
  assert.equal(summary.totalReceived, 19000);
  assert.equal(summary.totalPending, 138000);
  assert.equal(summary.openBillsCount, 2);
});

test("daily pending series sums multiple bills on the same day", () => {
  const series = buildDailyPendingSeries(sampleEntries, [
    "2026-12-01",
    "2026-12-02",
    "2026-12-03",
  ]);
  assert.equal(series[0].pending, 0);
  assert.equal(series[1].pending, 138000);
  assert.equal(series[1].billCount, 2);
  assert.equal(series[2].pending, 0);
});

test("Indian currency formatting uses lakh/crore grouping", () => {
  assert.equal(formatINR(138000), "₹1,38,000");
  assert.equal(formatINR(12500000), "₹1,25,00,000");
  assert.equal(formatINRCompactLabel(138000), "1.38 lakh");
  assert.equal(formatINRCompactLabel(12500000), "1.25 crore");
  assert.equal(formatINRCompactLabel(45000), null);
});
