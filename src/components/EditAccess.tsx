"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { setStoredEditToken } from "@/lib/edit-token";
import { useStoredEditToken } from "@/lib/use-stored-edit-token";

export function EditAccess({ splitId }: { splitId: string }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const tokenFromUrl = searchParams.get("et");
  const storedToken = useStoredEditToken(splitId);

  useEffect(() => {
    if (!tokenFromUrl) return;
    setStoredEditToken(splitId, tokenFromUrl);
    // Strip the token from the visible/shareable URL so it isn't
    // accidentally copied along with the plain results link.
    router.replace(`/split/${splitId}`);
  }, [tokenFromUrl, splitId, router]);

  const authorized = Boolean(tokenFromUrl || storedToken);
  if (!authorized) return null;

  return (
    <Link
      href={`/split/${splitId}/edit`}
      className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
    >
      Edit split
    </Link>
  );
}
