"use client";

import { useId, useState } from "react";

interface AutocompleteInputProps {
  label?: string;
  value: string;
  onChange: (next: string) => void;
  suggestions: string[];
  placeholder?: string;
  required?: boolean;
  error?: string;
  ariaLabel?: string;
}

export function DuesAutocompleteInput({
  label,
  value,
  onChange,
  suggestions,
  placeholder,
  required = false,
  error,
  ariaLabel,
}: AutocompleteInputProps) {
  const id = useId();
  const listId = `${id}-list`;
  const [isOpen, setIsOpen] = useState(false);

  const query = value.trim().toLowerCase();
  const filtered = suggestions.filter((item) => {
    if (!query) return true;
    const lower = item.toLowerCase();
    return lower.includes(query) && lower !== query;
  });

  const showList = isOpen && filtered.length > 0;

  return (
    <div className="relative">
      {label && (
        <label
          htmlFor={id}
          className="block text-sm font-medium text-slate-800 mb-1.5"
        >
          {label}
          {required && <span className="text-red-600 ml-1">*</span>}
        </label>
      )}

      <div className="relative">
        <input
          id={id}
          type="text"
          value={value}
          placeholder={placeholder}
          aria-label={ariaLabel ?? label}
          autoComplete="off"
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-invalid={Boolean(error)}
          onFocus={() => setIsOpen(true)}
          onBlur={() => setTimeout(() => setIsOpen(false), 120)}
          onChange={(e) => {
            onChange(e.target.value);
            setIsOpen(true);
          }}
          className={`w-full min-h-[46px] px-3.5 py-2.5 text-base bg-white border rounded-md text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 focus:ring-[#2d7a5e]/20 focus:border-[#2d7a5e] ${
            value ? "pr-16" : ""
          } ${
            error
              ? "border-red-500"
              : "border-slate-300 hover:border-slate-400"
          }`}
        />

        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="absolute right-2 top-1/2 -translate-y-1/2 px-2 py-1 text-xs font-medium text-slate-500 hover:text-slate-800 rounded"
          >
            Clear
          </button>
        )}
      </div>

      {showList && (
        <ul
          id={listId}
          role="listbox"
          className="absolute z-30 left-0 right-0 mt-1 max-h-56 overflow-y-auto bg-white border border-slate-300 rounded-md shadow-sm divide-y divide-slate-100"
        >
          {filtered.map((item) => (
            <li key={item}>
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  onChange(item);
                  setIsOpen(false);
                }}
                className="w-full text-left px-3.5 py-2.5 min-h-[42px] text-sm text-slate-800 hover:bg-slate-50 focus:bg-slate-50 focus:outline-none transition-colors"
              >
                {item}
              </button>
            </li>
          ))}
        </ul>
      )}

      {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}
    </div>
  );
}
