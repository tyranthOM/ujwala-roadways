import type { Metadata } from "next";
import { CalibrationWorkspace } from "@/components/CalibrationWorkspace";

export const metadata: Metadata = {
  title: "Printer Calibration | Ujwala Roadways",
  description:
    "Align A4 pre-printed invoice print offsets and scale per printer.",
};

export default function CalibrationPage() {
  return <CalibrationWorkspace />;
}
