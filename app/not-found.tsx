import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-24 text-center sm:px-6">
      <p className="text-sm font-semibold text-primary">404</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight">Page not found</h1>
      <p className="mt-3 text-muted">That roadmap doesn&apos;t exist or has moved.</p>
      <Link href="/roadmaps" className="mt-6 inline-block font-semibold text-primary-ink hover:underline">
        Browse all roadmaps
      </Link>
    </div>
  );
}
