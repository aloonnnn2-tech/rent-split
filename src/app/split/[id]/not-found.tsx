import Link from "next/link";

export default function SplitNotFound() {
  return (
    <main className="flex-1">
      <div className="mx-auto max-w-md px-6 py-24 text-center">
        <h1 className="text-2xl font-bold text-slate-900">This split wasn&apos;t found</h1>
        <p className="mt-3 text-slate-600">
          The link may be mistyped, or the split may have been removed. Double-check
          the link, or start a new one.
        </p>
        <div className="mt-8">
          <Link
            href="/create"
            className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Start a new split
          </Link>
        </div>
      </div>
    </main>
  );
}
