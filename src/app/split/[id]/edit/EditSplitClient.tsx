"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { SplitForm, initialFormValues } from "@/components/SplitForm";
import { updateSplitAction } from "@/app/actions";
import { useStoredEditToken } from "@/lib/use-stored-edit-token";
import type { RoomInput, SizeMode } from "@/lib/calculateSplit";

interface EditSplitClientProps {
  splitId: string;
  initial: {
    totalRent: number;
    currency: string;
    sizeMode: SizeMode;
    rooms: RoomInput[];
  };
}

export function EditSplitClient({ splitId, initial }: EditSplitClientProps) {
  const router = useRouter();
  const token = useStoredEditToken(splitId);

  useEffect(() => {
    if (!token) {
      router.replace(`/split/${splitId}`);
    }
  }, [token, splitId, router]);

  if (!token) {
    return (
      <main className="flex-1">
        <div className="mx-auto max-w-2xl px-6 py-12 text-slate-500">Checking edit access...</div>
      </main>
    );
  }

  return (
    <main className="flex-1">
      <div className="mx-auto max-w-2xl px-6 py-12">
        <h1 className="text-2xl font-bold text-slate-900">Edit split</h1>
        <p className="mt-2 text-slate-600">
          Update any input and recalculate. Your share link stays the same.
        </p>

        <div className="mt-8">
          <SplitForm
            submitLabel="Save changes"
            initialValues={initialFormValues(initial)}
            onSubmit={(payload) => updateSplitAction(splitId, token, payload)}
            onSuccess={() => router.push(`/split/${splitId}`)}
          />
        </div>
      </div>
    </main>
  );
}
