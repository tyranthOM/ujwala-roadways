import { getCurrentMonthKey, shiftMonthKey } from "./dates";
import { deriveDueStatus } from "./money";
import type { DueEntry } from "../types/due";

export function createSampleEntries(): DueEntry[] {
  const currentMonth = getCurrentMonthKey();
  const prevMonth = shiftMonthKey(currentMonth, -1);

  const raw: Omit<DueEntry, "status">[] = [
    {
      id: "seed-1",
      company: "Mahesh Textiles",
      partyName: "R. Manilal",
      billNo: "3816",
      baleNumbers: "13221, 13222",
      date: `${currentMonth}-03`,
      freightAmount: 28500,
      extraCharges: [
        { id: "sc-1", label: "Unloading", amount: 1200 },
        { id: "sc-2", label: "Detention", amount: 1800 },
      ],
      amountPaid: 10000,
      payments: [{ id: "sp-1", amount: 10000, date: `${currentMonth}-04` }],
      remarks: "Bhiwandi godown delivery",
    },
    {
      id: "seed-2",
      company: "S.R. Fab",
      partyName: "Navsari Cotton",
      billNo: "3844",
      baleNumbers: "13245 to 13250",
      date: `${currentMonth}-03`,
      freightAmount: 46000,
      extraCharges: [{ id: "sc-3", label: "Hamali", amount: 1500 }],
      amountPaid: 0,
      payments: [],
      remarks: "Part delivery at Bhiwandi",
    },
    {
      id: "seed-3",
      company: "Lobson Fabrics",
      partyName: "Shree Balaji Silk",
      billNo: "3826",
      baleNumbers: "13289 to 13298",
      date: `${currentMonth}-02`,
      freightAmount: 64000,
      extraCharges: [
        { id: "sc-4", label: "Unloading", amount: 2000 },
        { id: "sc-5", label: "Toll adjustment", amount: 900 },
      ],
      amountPaid: 25000,
      payments: [{ id: "sp-2", amount: 25000, date: `${currentMonth}-03` }],
    },
    {
      id: "seed-4",
      company: "Mahesh Textiles",
      partyName: "Kaveri Mills",
      billNo: "3847",
      baleNumbers: "12380, 12381",
      date: `${currentMonth}-01`,
      freightAmount: 19200,
      extraCharges: [],
      amountPaid: 19200,
      payments: [{ id: "sp-3", amount: 19200, date: `${currentMonth}-02` }],
      remarks: "Cleared in full via NEFT",
    },
    {
      id: "seed-5",
      company: "S.R. Fab",
      partyName: "R. Manilal",
      billNo: "3850",
      baleNumbers: "13335 to 13350",
      date: `${currentMonth}-04`,
      freightAmount: 52000,
      extraCharges: [{ id: "sc-6", label: "Detention", amount: 2500 }],
      amountPaid: 0,
      payments: [],
      remarks: "Waiting for party confirmation",
    },
    {
      id: "seed-6",
      company: "Mahesh Textiles",
      partyName: "R. Manilal",
      billNo: "3772",
      baleNumbers: "12110 to 12124",
      date: `${prevMonth}-24`,
      freightAmount: 42000,
      extraCharges: [{ id: "sc-7", label: "Unloading", amount: 1600 }],
      amountPaid: 20000,
      payments: [{ id: "sp-4", amount: 20000, date: `${prevMonth}-28` }],
      remarks: "Previous month balance carried forward",
    },
    {
      id: "seed-7",
      company: "Arvind Weaves",
      partyName: "Navsari Cotton",
      billNo: "3781",
      baleNumbers: "12201 to 12215",
      date: `${prevMonth}-18`,
      freightAmount: 38000,
      extraCharges: [{ id: "sc-8", label: "Hamali", amount: 1200 }],
      amountPaid: 0,
      payments: [],
    },
  ];

  return raw.map((entry) => ({
    ...entry,
    status: deriveDueStatus(
      entry.freightAmount,
      entry.extraCharges,
      entry.amountPaid
    ),
  }));
}
