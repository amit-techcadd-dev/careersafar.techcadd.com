import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Contact a counsellor" };

// Placeholder until TechCadd's contact details or form are added.
export default function ContactPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
      <h1 className="text-3xl font-extrabold tracking-tight">Talk to a TechCadd counsellor</h1>
      <p className="mt-3 text-muted">Contact details are coming soon.</p>
      <Link href="/roadmaps" className="mt-6 inline-block font-semibold text-primary-ink hover:underline">
        ← Back to roadmaps
      </Link>
    </div>
  );
}
