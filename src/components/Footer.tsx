import Link from "next/link";

export function Footer() {
  return (
    <footer className="no-print border-t border-slate-200 bg-white mt-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500">
        <p>Ujwala Roadways Transport and Logistics</p>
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
      </div>
    </footer>
  );
}
