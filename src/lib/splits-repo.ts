import "server-only";
import { createAdminClient } from "./supabase/admin";
import type { RoomInput, SizeMode } from "./calculateSplit";

export interface SplitRecord {
  id: string;
  editToken: string;
  totalRent: number;
  currency: string;
  sizeMode: SizeMode;
  rooms: RoomInput[];
  createdAt: string;
  updatedAt: string;
}

interface SplitRow {
  id: string;
  edit_token: string;
  total_rent: number | string;
  currency: string;
  size_mode: SizeMode;
  rooms: RoomInput[];
  created_at: string;
  updated_at: string;
}

function fromRow(row: SplitRow): SplitRecord {
  return {
    id: row.id,
    editToken: row.edit_token,
    totalRent: Number(row.total_rent),
    currency: row.currency,
    sizeMode: row.size_mode,
    rooms: row.rooms,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function insertSplit(params: {
  id: string;
  editToken: string;
  totalRent: number;
  currency: string;
  sizeMode: SizeMode;
  rooms: RoomInput[];
}): Promise<SplitRecord> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("splits")
    .insert({
      id: params.id,
      edit_token: params.editToken,
      total_rent: params.totalRent,
      currency: params.currency,
      size_mode: params.sizeMode,
      rooms: params.rooms,
    })
    .select()
    .single();

  if (error) throw new Error(`Failed to create split: ${error.message}`);
  return fromRow(data);
}

export async function getSplit(id: string): Promise<SplitRecord | null> {
  const supabase = createAdminClient();
  const { data, error } = await supabase.from("splits").select().eq("id", id).maybeSingle();
  if (error) throw new Error(`Failed to load split: ${error.message}`);
  if (!data) return null;
  return fromRow(data);
}

/** Returns null if the split doesn't exist OR the edit token doesn't match --
 * callers should treat both cases as "not authorized", not distinguish them. */
export async function updateSplit(
  id: string,
  editToken: string,
  params: { totalRent: number; currency: string; sizeMode: SizeMode; rooms: RoomInput[] }
): Promise<SplitRecord | null> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("splits")
    .update({
      total_rent: params.totalRent,
      currency: params.currency,
      size_mode: params.sizeMode,
      rooms: params.rooms,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("edit_token", editToken)
    .select()
    .maybeSingle();

  if (error) throw new Error(`Failed to update split: ${error.message}`);
  if (!data) return null;
  return fromRow(data);
}
