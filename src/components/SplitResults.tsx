import type { SplitResult } from "@/lib/calculateSplit";
import { formatCurrency } from "@/lib/formatCurrency";

export function SplitResults({ result }: { result: SplitResult }) {
  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
        Total rent: <span className="font-semibold text-slate-900">
          {formatCurrency(result.totalRent, result.currency)}/mo
        </span>{" "}
        &middot; equal split would be{" "}
        {formatCurrency(result.equalShareAmount, result.currency)}/room
      </div>

      <ul className="space-y-3">
        {result.rooms.map((room) => (
          <li key={room.id} className="rounded-xl border border-slate-200 p-4 sm:p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h3 className="font-semibold text-slate-900">{room.name}</h3>
              <div className="text-right">
                <span className="text-lg font-bold text-slate-900">
                  {formatCurrency(room.amount, result.currency)}
                </span>
                <span className="ml-1 text-sm text-slate-500">/mo</span>
              </div>
            </div>
            <div className="mt-1 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-sm">
              <p
                className={
                  room.deltaFromEqual > 0
                    ? "text-emerald-700"
                    : room.deltaFromEqual < 0
                      ? "text-blue-700"
                      : "text-slate-500"
                }
              >
                {room.explanation}
              </p>
              <p className="text-slate-500">{room.percent.toFixed(1)}% of total</p>
            </div>
          </li>
        ))}
      </ul>

      <p className="text-xs text-slate-400">
        Room amounts always add up to exactly {formatCurrency(result.totalRent, result.currency)}.
      </p>
    </div>
  );
}
