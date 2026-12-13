"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { PwaInstallButton } from "./PwaInstallButton";

const NAV_ITEMS = [
  { href: "/", label: "Loading" },
  { href: "/invoice", label: "Invoice" },
  { href: "/dues", label: "Dues" },
  { href: "/ocr", label: "OCR" },
  { href: "/profile", label: "Profile" },
];

export function Header() {
  const pathname = usePathname();

  const subtitle =
    pathname === "/invoice"
      ? "Pre-printed GST Tax Invoice"
      : pathname === "/dues"
        ? "Pending freight and extra charges ledger"
        : pathname === "/ocr"
          ? "Local challan & GP scan extractor"
          : pathname === "/calibration"
            ? "Printer alignment calibration"
            : pathname === "/profile" || pathname === "/companies"
              ? "Company and party profiles"
              : "Loading and dispatch entry";

  return (
    <header className="no-print border-b border-slate-200 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3.5 focus:outline-none">
          <Image
            src="/logo.png"
            alt="Ujwala Roadways"
            width={466}
            height={164}
            priority
            className="h-9 sm:h-11 w-auto object-contain"
          />
          <div className="border-l border-slate-200 pl-3.5">
            <h1 className="text-base sm:text-lg font-semibold tracking-tight text-[#2c3a40]">
              Ujwala Roadways
            </h1>
            <p className="text-xs text-slate-500">{subtitle}</p>
          </div>
        </Link>

        <div className="flex flex-wrap items-center gap-4 sm:gap-5">
          <nav aria-label="Primary navigation" className="flex items-center gap-4 sm:gap-5">
            {NAV_ITEMS.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`py-1.5 text-sm font-medium border-b-2 transition-colors ${
                    isActive
                      ? "border-[#2d7a5e] text-[#2d7a5e]"
                      : "border-transparent text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <PwaInstallButton />
        </div>
      </div>
    </header>
  );
}
