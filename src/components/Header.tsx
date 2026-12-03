import Image from "next/image";
import Link from "next/link";

export function Header() {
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
            <p className="text-xs text-slate-500">
              Quotation and dispatch entry
            </p>
          </div>
        </Link>

        <div className="text-xs text-slate-500 flex flex-wrap items-center gap-x-3 gap-y-1 sm:text-right">
          <a
            href="tel:7715939937"
            className="hover:text-[#2d7a5e] transition-colors"
          >
            Contact: <span className="font-medium text-slate-700">7715939937</span>
          </a>
          <span className="text-slate-300" aria-hidden="true">
            |
          </span>
          <a
            href="mailto:ujwalaroadways26@gmail.com"
            className="font-medium text-slate-700 hover:text-[#2d7a5e] transition-colors"
          >
            ujwalaroadways26@gmail.com
          </a>
        </div>
      </div>
    </header>
  );
}
