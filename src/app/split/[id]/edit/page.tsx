import { notFound } from "next/navigation";
import { getSplit } from "@/lib/splits-repo";
import { EditSplitClient } from "./EditSplitClient";

export default async function EditSplitPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const split = await getSplit(id);

  if (!split) {
    notFound();
  }

  return (
    <EditSplitClient
      splitId={id}
      initial={{
        totalRent: split.totalRent,
        currency: split.currency,
        sizeMode: split.sizeMode,
        rooms: split.rooms,
      }}
    />
  );
}
