import { Suspense } from "react";
import { notFound } from "next/navigation";
import { calculateSplit } from "@/lib/calculateSplit";
import { getSplit } from "@/lib/splits-repo";
import { SplitResults } from "@/components/SplitResults";
import { CopyLinkButton } from "@/components/CopyLinkButton";
import { EditAccess } from "@/components/EditAccess";

export default async function SplitResultsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const split = await getSplit(id);

  if (!split) {
    notFound();
  }

  const result = calculateSplit({
    totalRent: split.totalRent,
    currency: split.currency,
    sizeMode: split.sizeMode,
    rooms: split.rooms,
  });

  return (
    <main className="flex-1">
      <div className="mx-auto max-w-2xl px-6 py-12">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Rent split results</h1>
            <p className="mt-1 text-sm text-slate-500">
              Anyone with this link can view this breakdown.
            </p>
          </div>
          <div className="flex gap-2">
            <CopyLinkButton path={`/split/${id}`} />
            <Suspense fallback={null}>
              <EditAccess splitId={id} />
            </Suspense>
          </div>
        </div>

        <div className="mt-8">
          <SplitResults result={result} />
        </div>
      </div>
    </main>
  );
}
