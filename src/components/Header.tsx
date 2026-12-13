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
        <Link href="/" className="flex items-center gap-4 focus:outline-none">
          <Image
            src="/logo.png"
            alt="Ujwala Roadways"
            width={466}
            height={164}
            priority
            className="h-10 sm:h-12 w-auto object-contain"
          />
          <div className="border-l border-slate-200 pl-4">
            <h1 className="text-lg sm:text-xl font-semibold tracking-tight text-[#2c3a40]">
              Running Remaining
            </h1>
            <p className="text-xs text-slate-500">{subtitle}</p>
          </div>
        </Link>

        <div className="flex flex-wrap items-center gap-4">
          <nav aria-label="Primary navigation" className="flex items-center gap-4">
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

          <div className="flex flex-wrap text-xs text-slate-600 items-center gap-x-3 gap-y-1 md:border-l md:border-slate-200 md:pl-4">
            <a
              href="tel:+917715939937"
              className="font-medium text-slate-700 hover:text-[#2d7a5e] underline underline-offset-2 transition-colors"
            >
              +91 7715939937
            </a>
            <span className="text-slate-300" aria-hidden="true">
              |
            </span>
            <a
              href="mailto:ujwalaroadways26@gmail.com"
              className="font-medium text-slate-700 hover:text-[#2d7a5e] underline underline-offset-2 transition-colors"
            >
              ujwalaroadways26@gmail.com
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}
