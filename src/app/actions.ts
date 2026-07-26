"use server";

import { nanoid } from "nanoid";
import type { ZodError } from "zod";
import { splitInputSchema } from "@/lib/split-schema";
import { insertSplit, updateSplit } from "@/lib/splits-repo";

export interface ActionResult<T> {
  ok: boolean;
  data?: T;
  fieldErrors?: Record<string, string>;
  formError?: string;
}

function flattenZodErrors(error: ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    out[issue.path.join(".")] = issue.message;
  }
  return out;
}

export async function createSplitAction(
  payload: unknown
): Promise<ActionResult<{ id: string; editToken: string }>> {
  const parsed = splitInputSchema.safeParse(payload);
  if (!parsed.success) {
    return { ok: false, fieldErrors: flattenZodErrors(parsed.error) };
  }

  const id = nanoid(10);
  const editToken = nanoid(24);

  try {
    await insertSplit({
      id,
      editToken,
      totalRent: parsed.data.totalRent,
      currency: parsed.data.currency,
      sizeMode: parsed.data.sizeMode,
      rooms: parsed.data.rooms,
    });
  } catch (err) {
    return { ok: false, formError: err instanceof Error ? err.message : "Failed to create split" };
  }

  return { ok: true, data: { id, editToken } };
}

export async function updateSplitAction(
  id: string,
  editToken: string,
  payload: unknown
): Promise<ActionResult<{ id: string }>> {
  const parsed = splitInputSchema.safeParse(payload);
  if (!parsed.success) {
    return { ok: false, fieldErrors: flattenZodErrors(parsed.error) };
  }

  if (!editToken) {
    return { ok: false, formError: "Missing edit link. Open this split from your original edit link to make changes." };
  }

  try {
    const updated = await updateSplit(id, editToken, {
      totalRent: parsed.data.totalRent,
      currency: parsed.data.currency,
      sizeMode: parsed.data.sizeMode,
      rooms: parsed.data.rooms,
    });
    if (!updated) {
      return {
        ok: false,
        formError: "You don't have permission to edit this split, or it no longer exists.",
      };
    }
  } catch (err) {
    return { ok: false, formError: err instanceof Error ? err.message : "Failed to update split" };
  }

  return { ok: true, data: { id } };
}
