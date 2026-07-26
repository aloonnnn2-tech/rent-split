export type SizeMode = "rough" | "sqft";
export type RoughSize = "small" | "medium" | "large";
export type Rating3 = "poor" | "average" | "great";
export type Noise = "quiet" | "average" | "noisy";

export interface RoomInput {
  id: string;
  name: string;
  roughSize?: RoughSize;
  sqft?: number;
  naturalLight: Rating3;
  privateBathroom: boolean;
  closetSpace: Rating3;
  noise: Noise;
}

export interface SplitInput {
  totalRent: number;
  currency: string;
  sizeMode: SizeMode;
  rooms: RoomInput[];
}

export interface FactorContribution {
  factor: "size" | "privateBathroom" | "naturalLight" | "closetSpace" | "noise";
  label: string;
  points: number;
}

export interface RoomResult {
  id: string;
  name: string;
  amountCents: number;
  amount: number;
  percent: number;
  score: number;
  equalShareAmount: number;
  deltaFromEqual: number;
  explanation: string;
  factors: FactorContribution[];
}

export interface SplitResult {
  totalRent: number;
  currency: string;
  equalShareAmount: number;
  rooms: RoomResult[];
}

/**
 * Point weights for the fair-share scoring model. Every room starts at
 * `baseScore` and factors below shift it up or down. A room's dollar share
 * is its score divided by the sum of all room scores in the split, so the
 * shares always sum to exactly 100% regardless of these values.
 *
 * Size and private bathroom carry the largest swings (per product spec:
 * these should have the largest impact on price); light/closet/noise are
 * intentionally smaller. Tune these independently of the rest of the code.
 */
export const SPLIT_WEIGHTS = {
  baseScore: 100,
  roughSize: { small: -15, medium: 0, large: 15 } as Record<RoughSize, number>,
  privateBathroom: { yes: 12, no: 0 },
  naturalLight: { poor: -5, average: 0, great: 5 } as Record<Rating3, number>,
  closetSpace: { poor: -4, average: 0, great: 4 } as Record<Rating3, number>,
  noise: { noisy: -6, average: 0, quiet: 6 } as Record<Noise, number>,
  /**
   * Used only in "sqft" size mode. A room's adjustment is its % deviation
   * from the average sqft across the split, scaled by this factor and
   * capped at +/-`sqftCap` so it stays comparable in magnitude to the
   * rough-size S/M/L adjustment above (also +/-15).
   */
  sqftScalingFactor: 60,
  sqftCap: 15,
} as const;

function sizeContribution(
  room: RoomInput,
  sizeMode: SizeMode,
  averageSqft: number
): FactorContribution {
  if (sizeMode === "sqft") {
    const sqft = room.sqft ?? averageSqft;
    const deviation = averageSqft > 0 ? (sqft - averageSqft) / averageSqft : 0;
    const raw = deviation * SPLIT_WEIGHTS.sqftScalingFactor;
    const points = Math.max(-SPLIT_WEIGHTS.sqftCap, Math.min(SPLIT_WEIGHTS.sqftCap, raw));
    return { factor: "size", label: `${sqft} sq ft`, points };
  }

  const size = room.roughSize ?? "medium";
  const points = SPLIT_WEIGHTS.roughSize[size];
  const label = size === "medium" ? "average-size room" : `${size} room`;
  return { factor: "size", label, points };
}

function computeFactors(room: RoomInput, sizeMode: SizeMode, averageSqft: number): FactorContribution[] {
  const bathroomPoints = room.privateBathroom
    ? SPLIT_WEIGHTS.privateBathroom.yes
    : SPLIT_WEIGHTS.privateBathroom.no;

  return [
    sizeContribution(room, sizeMode, averageSqft),
    { factor: "privateBathroom", label: "private bathroom", points: bathroomPoints },
    {
      factor: "naturalLight",
      label: `${room.naturalLight} natural light`,
      points: SPLIT_WEIGHTS.naturalLight[room.naturalLight],
    },
    {
      factor: "closetSpace",
      label: `${room.closetSpace} closet space`,
      points: SPLIT_WEIGHTS.closetSpace[room.closetSpace],
    },
    { factor: "noise", label: room.noise === "average" ? "average noise" : room.noise, points: SPLIT_WEIGHTS.noise[room.noise] },
  ];
}

function explanationFor(delta: number, factors: FactorContribution[]): string {
  if (Math.abs(delta) < 0.005) {
    return "Equal to an equal split.";
  }

  const sign = delta > 0 ? "+" : "-";
  const reasons = factors
    .filter((f) => f.points !== 0)
    .sort((a, b) => Math.abs(b.points) - Math.abs(a.points))
    .slice(0, 2)
    .map((f) => f.label);

  const reasonText = reasons.length > 0 ? `: ${reasons.join(", ")}` : "";
  return `${sign}$${Math.abs(delta).toFixed(2)} vs. equal split${reasonText}`;
}

/** Largest-remainder rounding: converts fractional dollar shares into whole
 * cents that sum exactly to `totalCents`, giving leftover cents to the
 * rooms with the largest rounding remainder first. */
function allocateCents(shares: number[], totalCents: number): number[] {
  const rawCents = shares.map((share) => share * totalCents);
  const floors = rawCents.map((c) => Math.floor(c));
  const remainders = rawCents.map((c, i) => c - floors[i]);
  let leftover = totalCents - floors.reduce((sum, c) => sum + c, 0);

  const order = remainders
    .map((r, i) => ({ i, r }))
    .sort((a, b) => b.r - a.r)
    .map((x) => x.i);

  const result = [...floors];
  for (let k = 0; k < order.length && leftover > 0; k++) {
    result[order[k]] += 1;
    leftover--;
  }
  return result;
}

export function calculateSplit(input: SplitInput): SplitResult {
  const { totalRent, currency, sizeMode, rooms } = input;

  if (rooms.length === 0) {
    throw new Error("calculateSplit requires at least one room");
  }

  const sqftRooms = rooms.map((r) => r.sqft).filter((v): v is number => typeof v === "number");
  const averageSqft = sqftRooms.length > 0 ? sqftRooms.reduce((a, b) => a + b, 0) / sqftRooms.length : 0;

  const perRoomFactors = rooms.map((room) => computeFactors(room, sizeMode, averageSqft));
  const scores = perRoomFactors.map((factors) =>
    factors.reduce((sum, f) => sum + f.points, SPLIT_WEIGHTS.baseScore as number)
  );
  const totalScore = scores.reduce((a, b) => a + b, 0);
  const shares = scores.map((s) => s / totalScore);

  const totalCents = Math.round(totalRent * 100);
  const cents = allocateCents(shares, totalCents);
  const equalShareCents = Math.round(totalCents / rooms.length);

  const resultRooms: RoomResult[] = rooms.map((room, i) => {
    const amountCents = cents[i];
    const amount = amountCents / 100;
    const equalShareAmount = equalShareCents / 100;
    const delta = amount - equalShareAmount;

    return {
      id: room.id,
      name: room.name,
      amountCents,
      amount,
      percent: (amountCents / totalCents) * 100,
      score: scores[i],
      equalShareAmount,
      deltaFromEqual: delta,
      explanation: explanationFor(delta, perRoomFactors[i]),
      factors: perRoomFactors[i],
    };
  });

  return {
    totalRent,
    currency,
    equalShareAmount: equalShareCents / 100,
    rooms: resultRooms,
  };
}
