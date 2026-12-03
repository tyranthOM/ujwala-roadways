"use client";

import { useId, useState } from "react";

interface AutocompleteInputProps {
  label: string;
  value: string;
  onChange: (nextValue: string) => void;
  suggestions: string[];
  placeholder?: string;
  required?: boolean;
  error?: string;
  inputId?: string;
}

export function AutocompleteInput({
  label,
  value,
  onChange,
  suggestions,
  placeholder,
  required = false,
  error,
  inputId,
}: AutocompleteInputProps) {
  const generatedId = useId();
  const fieldId = inputId ?? generatedId;
  const listId = `${fieldId}-listbox`;
  const [isOpen, setIsOpen] = useState(false);

  const normalizedQuery = value.trim().toLowerCase();
  const filteredSuggestions = suggestions.filter((item) => {
    if (!normalizedQuery) return true;
    const lower = item.toLowerCase();
    return lower.includes(normalizedQuery) && lower !== normalizedQuery;
  });

  const showDropdown = isOpen && filteredSuggestions.length > 0;

  return (
    <div className="relative">
      <label
        htmlFor={fieldId}
        className="block text-sm font-medium text-slate-800 mb-1.5"
      >
        {label}
        {required && <span className="text-red-600 ml-1">*</span>}
      </label>
      <input
        id={fieldId}
        type="text"
        value={value}
        placeholder={placeholder}
        autoComplete="off"
        role="combobox"
        aria-expanded={showDropdown}
        aria-controls={listId}
        aria-invalid={Boolean(error)}
        onFocus={() => setIsOpen(true)}
        onBlur={() => {
          setTimeout(() => setIsOpen(false), 120);
        }}
        onChange={(e) => {
          onChange(e.target.value);
          setIsOpen(true);
        }}
        className={`w-full min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm bg-white border rounded-md text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 focus:ring-[#2d7a5e]/20 focus:border-[#2d7a5e] ${
          error ? "border-red-500" : "border-slate-300 hover:border-slate-400"
        }`}
      />
      {showDropdown && (
        <ul
          id={listId}
          role="listbox"
          className="absolute z-20 left-0 right-0 mt-1 max-h-52 overflow-y-auto bg-white border border-slate-300 rounded-md shadow-sm divide-y divide-slate-100"
        >
          {filteredSuggestions.map((item) => (
            <li key={item}>
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  onChange(item);
                  setIsOpen(false);
                }}
                className="w-full text-left px-3.5 py-2.5 min-h-[44px] text-sm text-slate-800 hover:bg-slate-50 focus:bg-slate-50 focus:outline-none transition-colors"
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
