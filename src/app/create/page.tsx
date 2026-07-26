"use client";

import { useRouter } from "next/navigation";
import { createSplitAction } from "@/app/actions";
import { SplitForm, initialFormValues } from "@/components/SplitForm";
import { setStoredEditToken } from "@/lib/edit-token";

export default function CreateSplitPage() {
  const router = useRouter();

  return (
    <main className="flex-1">
      <div className="mx-auto max-w-2xl px-6 py-12">
        <h1 className="text-2xl font-bold text-slate-900">Create a split</h1>
        <p className="mt-2 text-slate-600">
          Enter your total rent and add 2-6 rooms. You&apos;ll get a shareable results
          link when you&apos;re done.
        </p>

        <div className="mt-8">
          <SplitForm
            submitLabel="Calculate split"
            initialValues={initialFormValues()}
            onSubmit={createSplitAction}
            onSuccess={({ id, editToken }) => {
              setStoredEditToken(id, editToken);
              router.push(`/split/${id}?et=${editToken}`);
            }}
          />
        </div>
      </div>
    </main>
  );
}
