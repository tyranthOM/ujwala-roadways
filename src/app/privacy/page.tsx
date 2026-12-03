import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy | Ujwala Roadways",
  description: "Privacy Policy for Ujwala Roadways Running Remaining dispatch log.",
};

export default function PrivacyPolicyPage() {
  return (
    <article className="max-w-3xl space-y-6 text-sm leading-relaxed text-slate-700">
      <div className="space-y-2 border-b border-slate-200 pb-4">
        <Link
          href="/"
          className="inline-block text-xs font-medium text-[#2d7a5e] hover:underline"
        >
          Back to Running Remaining
        </Link>
        <h1 className="text-2xl font-semibold text-slate-900">
          Privacy Policy
        </h1>
        <p className="text-xs text-slate-500">
          Ujwala Roadways Transport and Logistics
        </p>
      </div>

      <section className="space-y-2">
        <h2 className="text-base font-semibold text-slate-900">
          1. Information Entered in This Application
        </h2>
        <p>
          This loading and dispatch entry tool records company names, party
          names, bill numbers, bale counts, bale numbers, transport details, LR
          numbers, dispatch dates, and optional party add-on notes entered by
          authorized Ujwala Roadways staff or agents.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-semibold text-slate-900">
          2. Local Browser Storage
        </h2>
        <p>
          Entries saved in this version of the application are stored locally
          within your browser using localStorage so autocomplete suggestions and
          recent entries remain available on your device. No entries are
          transmitted to external analytics networks or third-party advertising
          services.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-semibold text-slate-900">
          3. Data Control and Deletion
        </h2>
        <p>
          You may edit or delete any saved dispatch entry directly from the
          Saved Entries panel at any time, or clear browser site data to remove
          all locally stored records from your device.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-semibold text-slate-900">4. Contact</h2>
        <p>
          For questions regarding dispatch records or privacy practices at
          Ujwala Roadways, call{" "}
          <a
            href="tel:+917715939937"
            className="font-medium text-slate-900 hover:text-[#2d7a5e] underline"
          >
            +91 7715939937
          </a>{" "}
          or email{" "}
          <a
            href="mailto:ujwalaroadways26@gmail.com"
            className="font-medium text-slate-900 hover:text-[#2d7a5e] underline"
          >
            ujwalaroadways26@gmail.com
          </a>
          .
        </p>
      </section>
    </article>
  );
}
