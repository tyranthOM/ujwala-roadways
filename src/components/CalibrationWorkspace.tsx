"use client";

import { useSyncExternalStore } from "react";
import { calibrationStorage } from "@/lib/storage";
import type { CalibrationSettings } from "@/types/invoice";
import { InvoicePrintSheet } from "./InvoicePrintSheet";

function roundStep(value: number, step: number): number {
  const factor = Math.round(1 / step);
  return Math.round(value * factor) / factor;
}

export function CalibrationWorkspace() {
  const calibration = useSyncExternalStore(
    (listener) => calibrationStorage.subscribe(listener),
    () => calibrationStorage.getCalibration(),
    () => calibrationStorage.getServerSnapshot()
  );

  const updateSettings = (patch: Partial<CalibrationSettings>) => {
    calibrationStorage.saveCalibration({
      ...calibration,
      ...patch,
    });
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
      <section className="no-print xl:col-span-5 border border-slate-200 rounded-md bg-white p-5 space-y-5">
        <div className="pb-3 border-b border-slate-100">
          <h2 className="text-base font-semibold text-slate-900">
            Printer Calibration
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Print a test sheet onto blank pre-printed A4 invoice paper and
            nudge offsets in 0.5 mm steps until the boxes line up. Saved per
            browser.
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <label
              htmlFor="offset-x"
              className="block text-sm font-medium text-slate-800 mb-1.5"
            >
              Horizontal offset X (mm)
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  updateSettings({
                    offsetXMm: roundStep(calibration.offsetXMm - 0.5, 0.5),
                  })
                }
                className="min-h-[44px] px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:border-[#2d7a5e] rounded-md transition-colors"
              >
                -0.5
              </button>
              <input
                id="offset-x"
                type="number"
                step="0.5"
                value={calibration.offsetXMm}
                onChange={(e) =>
                  updateSettings({
                    offsetXMm: Number(e.target.value) || 0,
                  })
                }
                className="w-full min-h-[44px] px-3 py-2 text-sm text-center bg-white border border-slate-300 rounded-md tabular-nums focus:outline-none focus:ring-2 focus:ring-[#2d7a5e]/20 focus:border-[#2d7a5e]"
              />
              <button
                type="button"
                onClick={() =>
                  updateSettings({
                    offsetXMm: roundStep(calibration.offsetXMm + 0.5, 0.5),
                  })
                }
                className="min-h-[44px] px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:border-[#2d7a5e] rounded-md transition-colors"
              >
                +0.5
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="offset-y"
              className="block text-sm font-medium text-slate-800 mb-1.5"
            >
              Vertical offset Y (mm)
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  updateSettings({
                    offsetYMm: roundStep(calibration.offsetYMm - 0.5, 0.5),
                  })
                }
                className="min-h-[44px] px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:border-[#2d7a5e] rounded-md transition-colors"
              >
                -0.5
              </button>
              <input
                id="offset-y"
                type="number"
                step="0.5"
                value={calibration.offsetYMm}
                onChange={(e) =>
                  updateSettings({
                    offsetYMm: Number(e.target.value) || 0,
                  })
                }
                className="w-full min-h-[44px] px-3 py-2 text-sm text-center bg-white border border-slate-300 rounded-md tabular-nums focus:outline-none focus:ring-2 focus:ring-[#2d7a5e]/20 focus:border-[#2d7a5e]"
              />
              <button
                type="button"
                onClick={() =>
                  updateSettings({
                    offsetYMm: roundStep(calibration.offsetYMm + 0.5, 0.5),
                  })
                }
                className="min-h-[44px] px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:border-[#2d7a5e] rounded-md transition-colors"
              >
                +0.5
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="calib-scale"
              className="block text-sm font-medium text-slate-800 mb-1.5"
            >
              Scale factor
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  updateSettings({
                    scale: Math.max(
                      0.85,
                      roundStep(calibration.scale - 0.005, 0.005)
                    ),
                  })
                }
                className="min-h-[44px] px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:border-[#2d7a5e] rounded-md transition-colors"
              >
                -0.005
              </button>
              <input
                id="calib-scale"
                type="number"
                step="0.005"
                min="0.85"
                max="1.15"
                value={calibration.scale}
                onChange={(e) => {
                  const next = Number(e.target.value);
                  if (Number.isFinite(next) && next > 0) {
                    updateSettings({ scale: next });
                  }
                }}
                className="w-full min-h-[44px] px-3 py-2 text-sm text-center bg-white border border-slate-300 rounded-md tabular-nums focus:outline-none focus:ring-2 focus:ring-[#2d7a5e]/20 focus:border-[#2d7a5e]"
              />
              <button
                type="button"
                onClick={() =>
                  updateSettings({
                    scale: Math.min(
                      1.15,
                      roundStep(calibration.scale + 0.005, 0.005)
                    ),
                  })
                }
                className="min-h-[44px] px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:border-[#2d7a5e] rounded-md transition-colors"
              >
                +0.005
              </button>
            </div>
          </div>
        </div>

        <div className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-md p-3">
          Print dialog settings: set Scale to <strong>100%</strong>, Margins to{" "}
          <strong>None</strong>, and turn <strong>Headers and footers</strong>{" "}
          off.
        </div>

        <div className="flex flex-wrap gap-3 pt-1">
          <button
            type="button"
            onClick={() => window.print()}
            className="min-h-[44px] px-5 py-2.5 text-sm font-semibold text-white bg-[#2d7a5e] hover:bg-[#23614a] rounded-md transition-colors"
          >
            Test print
          </button>

          <button
            type="button"
            onClick={() => calibrationStorage.resetCalibration()}
            className="min-h-[44px] px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:border-slate-400 rounded-md transition-colors"
          >
            Reset
          </button>
        </div>
      </section>

      <div className="xl:col-span-7">
        <div className="no-print mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">
            Calibration Preview (A4)
          </h3>
          <span className="text-xs text-slate-500 tabular-nums">
            X: {calibration.offsetXMm} mm | Y: {calibration.offsetYMm} mm |
            Scale: {calibration.scale}
          </span>
        </div>
        <InvoicePrintSheet calibration={calibration} calibrationMode />
      </div>
    </div>
  );
}
