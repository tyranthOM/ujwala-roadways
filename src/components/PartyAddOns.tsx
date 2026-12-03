"use client";

import { useState } from "react";
import {
  ADD_ON_PRESETS,
  type AddOnPreset,
  type PartyAddOn,
} from "@/types/dispatch";

interface PartyAddOnsProps {
  addOns: PartyAddOn[];
  onChange: (nextAddOns: PartyAddOn[]) => void;
  createId: () => string;
}

export function PartyAddOns({
  addOns,
  onChange,
  createId,
}: PartyAddOnsProps) {
  const [isOpen, setIsOpen] = useState(addOns.length > 0);

  const handleAddPreset = (preset: AddOnPreset) => {
    const nextItem: PartyAddOn = {
      id: createId(),
      kind: preset.kind,
      label: preset.kind === "custom" ? "" : preset.label,
      value: "",
    };
    onChange([...addOns, nextItem]);
    if (!isOpen) setIsOpen(true);
  };

  const handleUpdate = (
    id: string,
    field: "label" | "value",
    nextVal: string
  ) => {
    onChange(
      addOns.map((item) =>
        item.id === id ? { ...item, [field]: nextVal } : item
      )
    );
  };

  const handleRemove = (id: string) => {
    onChange(addOns.filter((item) => item.id !== id));
  };

  const filledCount = addOns.filter(
    (item) => item.value.trim() || item.label.trim()
  ).length;

  return (
    <div className="pt-2 border-t border-slate-100">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        className="inline-flex items-center gap-2 min-h-[36px] px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:text-[#2d7a5e] hover:bg-slate-50 border border-slate-200 rounded-md transition-colors"
      >
        <span>{isOpen ? "Hide add-on" : "Add-on"}</span>
        {filledCount > 0 && (
          <span className="px-1.5 py-0.5 text-[11px] bg-slate-100 text-slate-700 rounded">
            {filledCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="mt-3 space-y-3 bg-slate-50/70 border border-slate-200 rounded-md p-3">
          <div className="flex flex-wrap gap-2">
            {ADD_ON_PRESETS.map((preset) => (
              <button
                key={preset.kind}
                type="button"
                onClick={() => handleAddPreset(preset)}
                className="min-h-[38px] px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:border-[#2d7a5e] hover:text-[#2d7a5e] rounded-md transition-colors"
              >
                + {preset.label}
              </button>
            ))}
          </div>

          {addOns.length === 0 ? (
            <p className="text-xs text-slate-500">
              Select an option above to attach remarks, freight amount, packing
              type, or a custom field.
            </p>
          ) : (
            <div className="space-y-2.5">
              {addOns.map((item) => {
                const preset = ADD_ON_PRESETS.find((p) => p.kind === item.kind);
                return (
                  <div
                    key={item.id}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-start"
                  >
                    {item.kind === "custom" ? (
                      <input
                        type="text"
                        value={item.label}
                        placeholder="Field label"
                        aria-label="Custom field label"
                        onChange={(e) =>
                          handleUpdate(item.id, "label", e.target.value)
                        }
                        className="sm:col-span-4 min-h-[44px] px-3 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2d7a5e]/20 focus:border-[#2d7a5e]"
                      />
                    ) : (
                      <div className="sm:col-span-4 min-h-[44px] px-3 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-md flex items-center">
                        {item.label}
                      </div>
                    )}

                    <input
                      type="text"
                      inputMode={preset?.inputMode ?? "text"}
                      value={item.value}
                      placeholder={preset?.placeholder ?? "Value"}
                      aria-label={item.label || "Custom field value"}
                      onChange={(e) =>
                        handleUpdate(item.id, "value", e.target.value)
                      }
                      className="sm:col-span-6 min-h-[44px] px-3 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2d7a5e]/20 focus:border-[#2d7a5e]"
                    />

                    <button
                      type="button"
                      onClick={() => handleRemove(item.id)}
                      className="sm:col-span-2 min-h-[44px] px-3 py-2 text-xs font-medium text-slate-600 hover:text-red-700 bg-white border border-slate-300 hover:border-red-300 rounded-md transition-colors"
                    >
                      Remove
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
