import Link from "next/link";

export function Footer() {
  return (
    <footer className="no-print border-t border-slate-200 bg-white mt-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <p>Ujwala Roadways Transport and Logistics</p>
          <a
            href="tel:+917715939937"
            className="hover:text-[#2d7a5e] underline underline-offset-2 transition-colors"
          >
            +91 7715939937
          </a>
          <a
            href="mailto:ujwalaroadways26@gmail.com"
            className="hover:text-[#2d7a5e] underline underline-offset-2 transition-colors"
          >
            ujwalaroadways26@gmail.com
          </a>
        </div>
        <nav aria-label="Legal navigation" className="flex items-center gap-5">
          <Link
            href="/privacy"
            className="hover:text-[#2d7a5e] transition-colors py-1"
          >
            Privacy Policy
          </Link>
          <Link
            href="/terms"
            className="hover:text-[#2d7a5e] transition-colors py-1"
          >
            Terms and Conditions
          </Link>
        </nav>
        <span className="text-[11px] font-mono text-slate-400">
          Next.js · React · TypeScript · Tailwind CSS · Tesseract.js · PDF.js
        </span>
      </div>
    </footer>
  );
}
