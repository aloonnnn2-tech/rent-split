import Link from "next/link";

export default function LandingPage() {
  return (
    <main className="flex-1">
      <section className="mx-auto max-w-3xl px-6 py-16 sm:py-24 text-center">
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">
          Rent Split
        </p>
        <h1 className="mt-3 text-3xl sm:text-5xl font-bold tracking-tight text-slate-900">
          Splitting rent equally isn&apos;t fair when the rooms aren&apos;t equal.
        </h1>
        <p className="mt-6 text-lg text-slate-600">
          A windowless room with a shared bath shouldn&apos;t cost the same as a large
          room with an en-suite. Rate each bedroom, and get a fair, explainable
          rent split in seconds &mdash; no more awkward negotiating.
        </p>
        <div className="mt-10">
          <Link
            href="/create"
            className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-8 py-3 text-base font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors"
          >
            Start a split
          </Link>
        </div>
      </section>

      <section className="border-t border-slate-100 bg-slate-50">
        <div className="mx-auto max-w-5xl px-6 py-16">
          <h2 className="text-center text-2xl font-bold text-slate-900">How it works</h2>
          <div className="mt-10 grid gap-8 sm:grid-cols-3">
            <Step
              number="1"
              title="Enter your rent & rooms"
              body="Add your total monthly rent and 2-6 rooms. Rate each one on size, natural light, private bathroom, closet space, and noise."
            />
            <Step
              number="2"
              title="Get a fair split"
              body="We calculate a weighted, per-room dollar amount &mdash; and explain exactly why each room is above or below an equal split."
            />
            <Step
              number="3"
              title="Share the link"
              body="Send the results link to your roommates. Anyone can view it, no account needed. You can edit it later from the same browser."
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-6 py-16 text-center">
        <h2 className="text-2xl font-bold text-slate-900">Ready to settle it fairly?</h2>
        <p className="mt-3 text-slate-600">
          It takes about two minutes and works great on your phone.
        </p>
        <div className="mt-8">
          <Link
            href="/create"
            className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-8 py-3 text-base font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors"
          >
            Start a split
          </Link>
        </div>
      </section>
    </main>
  );
}

function Step({ number, title, body }: { number: string; title: string; body: string }) {
  return (
    <div className="text-left">
      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white">
        {number}
      </div>
      <h3 className="mt-4 font-semibold text-slate-900">{title}</h3>
      <p className="mt-2 text-sm text-slate-600">{body}</p>
    </div>
  );
}
