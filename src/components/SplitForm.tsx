"use client";

import { useState } from "react";
import type {
  Noise,
  Rating3,
  RoomInput,
  RoughSize,
  SizeMode,
} from "@/lib/calculateSplit";
import type { ActionResult } from "@/app/actions";

interface RoomFormState {
  id: string;
  name: string;
  roughSize: RoughSize | "";
  sqft: string;
  naturalLight: Rating3 | "";
  privateBathroom: "yes" | "no" | "";
  closetSpace: Rating3 | "";
  noise: Noise | "";
}

export interface SplitFormValues {
  totalRent: string;
  currency: string;
  sizeMode: SizeMode;
  rooms: RoomFormState[];
}

function newRoomId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `room-${Math.random().toString(36).slice(2)}`;
}

function emptyRoom(): RoomFormState {
  return {
    id: newRoomId(),
    name: "",
    roughSize: "",
    sqft: "",
    naturalLight: "",
    privateBathroom: "",
    closetSpace: "",
    noise: "",
  };
}

function roomToFormState(room: RoomInput): RoomFormState {
  return {
    id: room.id,
    name: room.name,
    roughSize: room.roughSize ?? "",
    sqft: room.sqft !== undefined ? String(room.sqft) : "",
    naturalLight: room.naturalLight,
    privateBathroom: room.privateBathroom ? "yes" : "no",
    closetSpace: room.closetSpace,
    noise: room.noise,
  };
}

export function initialFormValues(seed?: {
  totalRent: number;
  currency: string;
  sizeMode: SizeMode;
  rooms: RoomInput[];
}): SplitFormValues {
  if (seed) {
    return {
      totalRent: String(seed.totalRent),
      currency: seed.currency,
      sizeMode: seed.sizeMode,
      rooms: seed.rooms.map(roomToFormState),
    };
  }
  return {
    totalRent: "",
    currency: "$",
    sizeMode: "rough",
    rooms: [emptyRoom(), emptyRoom()],
  };
}

function buildPayload(values: SplitFormValues) {
  return {
    totalRent: Number(values.totalRent),
    currency: values.currency,
    sizeMode: values.sizeMode,
    rooms: values.rooms.map((room) => ({
      id: room.id,
      name: room.name,
      roughSize: values.sizeMode === "rough" ? room.roughSize || undefined : undefined,
      sqft: values.sizeMode === "sqft" ? (room.sqft ? Number(room.sqft) : undefined) : undefined,
      naturalLight: room.naturalLight || undefined,
      privateBathroom: room.privateBathroom || undefined,
      closetSpace: room.closetSpace || undefined,
      noise: room.noise || undefined,
    })),
  };
}

interface SplitFormProps<T extends { id: string }> {
  submitLabel: string;
  initialValues: SplitFormValues;
  onSubmit: (payload: unknown) => Promise<ActionResult<T>>;
  onSuccess: (data: T) => void;
}

export function SplitForm<T extends { id: string }>({
  submitLabel,
  initialValues,
  onSubmit,
  onSuccess,
}: SplitFormProps<T>) {
  const [values, setValues] = useState<SplitFormValues>(initialValues);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function updateRoom(index: number, patch: Partial<RoomFormState>) {
    setValues((v) => ({
      ...v,
      rooms: v.rooms.map((r, i) => (i === index ? { ...r, ...patch } : r)),
    }));
  }

  function addRoom() {
    if (values.rooms.length >= 6) return;
    setValues((v) => ({ ...v, rooms: [...v.rooms, emptyRoom()] }));
  }

  function removeRoom(index: number) {
    if (values.rooms.length <= 2) return;
    setValues((v) => ({ ...v, rooms: v.rooms.filter((_, i) => i !== index) }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setFormError(null);
    setFieldErrors({});

    const result = await onSubmit(buildPayload(values));

    if (!result.ok) {
      setFieldErrors(result.fieldErrors ?? {});
      setFormError(result.formError ?? (result.fieldErrors ? "Please fix the errors below." : null));
      setSubmitting(false);
      return;
    }

    onSuccess(result.data!);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-8">
      {formError && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {formError}
        </div>
      )}

      <fieldset className="grid gap-4 sm:grid-cols-[2fr_1fr]">
        <div>
          <label htmlFor="totalRent" className="block text-sm font-medium text-slate-700">
            Total monthly rent
          </label>
          <div className="mt-1 flex rounded-lg border border-slate-300 focus-within:ring-2 focus-within:ring-blue-500">
            <span className="flex items-center pl-3 text-slate-500">{values.currency || "$"}</span>
            <input
              id="totalRent"
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              value={values.totalRent}
              onChange={(e) => setValues((v) => ({ ...v, totalRent: e.target.value }))}
              className="w-full rounded-r-lg px-2 py-2 outline-none"
              placeholder="3000"
            />
          </div>
          {fieldErrors.totalRent && (
            <p className="mt-1 text-sm text-red-600">{fieldErrors.totalRent}</p>
          )}
        </div>

        <div>
          <label htmlFor="currency" className="block text-sm font-medium text-slate-700">
            Currency symbol
          </label>
          <input
            id="currency"
            type="text"
            maxLength={3}
            value={values.currency}
            onChange={(e) => setValues((v) => ({ ...v, currency: e.target.value }))}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="$"
          />
          {fieldErrors.currency && (
            <p className="mt-1 text-sm text-red-600">{fieldErrors.currency}</p>
          )}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-sm font-medium text-slate-700">How do you want to describe room size?</legend>
        <div className="mt-2 inline-flex rounded-lg border border-slate-300 p-1">
          {(["rough", "sqft"] as SizeMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setValues((v) => ({ ...v, sizeMode: mode }))}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                values.sizeMode === mode
                  ? "bg-blue-600 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {mode === "rough" ? "Rough size (S/M/L)" : "Exact sq ft"}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="space-y-6">
        {values.rooms.map((room, index) => (
          <RoomFields
            key={room.id}
            index={index}
            room={room}
            sizeMode={values.sizeMode}
            errors={fieldErrors}
            onChange={(patch) => updateRoom(index, patch)}
            onRemove={() => removeRoom(index)}
            canRemove={values.rooms.length > 2}
          />
        ))}
      </div>

      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={addRoom}
          disabled={values.rooms.length >= 6}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          + Add room ({values.rooms.length}/6)
        </button>

        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
}

function RoomFields({
  index,
  room,
  sizeMode,
  errors,
  onChange,
  onRemove,
  canRemove,
}: {
  index: number;
  room: RoomFormState;
  sizeMode: SizeMode;
  errors: Record<string, string>;
  onChange: (patch: Partial<RoomFormState>) => void;
  onRemove: () => void;
  canRemove: boolean;
}) {
  const prefix = `rooms.${index}.`;
  const err = (field: string) => errors[`${prefix}${field}`];

  return (
    <div className="rounded-xl border border-slate-200 p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1">
          <label className="block text-sm font-medium text-slate-700">Room name</label>
          <input
            type="text"
            value={room.name}
            onChange={(e) => onChange({ name: e.target.value })}
            placeholder={`Room ${index + 1}`}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
          />
          {err("name") && <p className="mt-1 text-sm text-red-600">{err("name")}</p>}
        </div>
        {canRemove && (
          <button
            type="button"
            onClick={onRemove}
            aria-label={`Remove ${room.name || `room ${index + 1}`}`}
            className="mt-6 text-sm font-medium text-slate-400 hover:text-red-600"
          >
            Remove
          </button>
        )}
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {sizeMode === "rough" ? (
          <div>
            <label className="block text-sm font-medium text-slate-700">Size</label>
            <SegmentedSelect
              value={room.roughSize}
              onChange={(v) => onChange({ roughSize: v as RoughSize })}
              options={[
                { value: "small", label: "Small" },
                { value: "medium", label: "Medium" },
                { value: "large", label: "Large" },
              ]}
            />
            {err("roughSize") && <p className="mt-1 text-sm text-red-600">{err("roughSize")}</p>}
          </div>
        ) : (
          <div>
            <label className="block text-sm font-medium text-slate-700">Square feet</label>
            <input
              type="number"
              min="1"
              inputMode="numeric"
              value={room.sqft}
              onChange={(e) => onChange({ sqft: e.target.value })}
              placeholder="120"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
            />
            {err("sqft") && <p className="mt-1 text-sm text-red-600">{err("sqft")}</p>}
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-slate-700">Private bathroom</label>
          <SegmentedSelect
            value={room.privateBathroom}
            onChange={(v) => onChange({ privateBathroom: v as "yes" | "no" })}
            options={[
              { value: "yes", label: "Yes" },
              { value: "no", label: "No" },
            ]}
          />
          {err("privateBathroom") && (
            <p className="mt-1 text-sm text-red-600">{err("privateBathroom")}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700">Natural light</label>
          <SegmentedSelect
            value={room.naturalLight}
            onChange={(v) => onChange({ naturalLight: v as Rating3 })}
            options={[
              { value: "poor", label: "Poor" },
              { value: "average", label: "Average" },
              { value: "great", label: "Great" },
            ]}
          />
          {err("naturalLight") && <p className="mt-1 text-sm text-red-600">{err("naturalLight")}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700">Closet / storage space</label>
          <SegmentedSelect
            value={room.closetSpace}
            onChange={(v) => onChange({ closetSpace: v as Rating3 })}
            options={[
              { value: "poor", label: "Poor" },
              { value: "average", label: "Average" },
              { value: "great", label: "Great" },
            ]}
          />
          {err("closetSpace") && <p className="mt-1 text-sm text-red-600">{err("closetSpace")}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700">Noise level</label>
          <SegmentedSelect
            value={room.noise}
            onChange={(v) => onChange({ noise: v as Noise })}
            options={[
              { value: "quiet", label: "Quiet" },
              { value: "average", label: "Average" },
              { value: "noisy", label: "Noisy" },
            ]}
          />
          {err("noise") && <p className="mt-1 text-sm text-red-600">{err("noise")}</p>}
        </div>
      </div>
    </div>
  );
}

function SegmentedSelect({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div className="mt-1 flex rounded-lg border border-slate-300 p-1">
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          className={`flex-1 rounded-md px-2 py-1.5 text-sm font-medium transition-colors ${
            value === opt.value ? "bg-blue-600 text-white" : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
