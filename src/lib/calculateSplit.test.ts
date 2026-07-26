import { describe, expect, it } from "vitest";
import { calculateSplit, type RoomInput, type SplitInput } from "./calculateSplit";

function room(overrides: Partial<RoomInput> & { id: string; name: string }): RoomInput {
  return {
    roughSize: "medium",
    naturalLight: "average",
    privateBathroom: false,
    closetSpace: "average",
    noise: "average",
    ...overrides,
  };
}

describe("calculateSplit", () => {
  it("splits identical rooms exactly equally", () => {
    const input: SplitInput = {
      totalRent: 3000,
      currency: "$",
      sizeMode: "rough",
      rooms: [
        room({ id: "a", name: "Room A" }),
        room({ id: "b", name: "Room B" }),
        room({ id: "c", name: "Room C" }),
      ],
    };

    const result = calculateSplit(input);
    expect(result.rooms.map((r) => r.amount)).toEqual([1000, 1000, 1000]);
    expect(result.rooms.every((r) => r.deltaFromEqual === 0)).toBe(true);
  });

  it("always sums exactly to totalRent in cents, even with an odd remainder", () => {
    const input: SplitInput = {
      totalRent: 1000.01,
      currency: "$",
      sizeMode: "rough",
      rooms: [
        room({ id: "a", name: "Room A" }),
        room({ id: "b", name: "Room B" }),
        room({ id: "c", name: "Room C" }),
      ],
    };

    const result = calculateSplit(input);
    const sumCents = result.rooms.reduce((sum, r) => sum + r.amountCents, 0);
    expect(sumCents).toBe(100001);
  });

  it("gives a larger room with a private bathroom a bigger share than a small room without one", () => {
    const input: SplitInput = {
      totalRent: 2000,
      currency: "$",
      sizeMode: "rough",
      rooms: [
        room({ id: "big", name: "Big room", roughSize: "large", privateBathroom: true }),
        room({ id: "small", name: "Small room", roughSize: "small", privateBathroom: false }),
      ],
    };

    const result = calculateSplit(input);
    const big = result.rooms.find((r) => r.id === "big")!;
    const small = result.rooms.find((r) => r.id === "small")!;

    expect(big.amount).toBeGreaterThan(small.amount);
    expect(big.deltaFromEqual).toBeGreaterThan(0);
    expect(small.deltaFromEqual).toBeLessThan(0);
    // still sums to the total
    expect(Math.round((big.amount + small.amount) * 100)).toBe(200000);
  });

  it("weighs size and bathroom more heavily than light, closet, and noise", () => {
    const input: SplitInput = {
      totalRent: 1000,
      currency: "$",
      sizeMode: "rough",
      rooms: [
        room({ id: "size-large", name: "Large", roughSize: "large" }),
        room({ id: "bath", name: "Bath", privateBathroom: true }),
        room({ id: "light-great", name: "Light", naturalLight: "great" }),
        room({ id: "closet-great", name: "Closet", closetSpace: "great" }),
        room({ id: "noise-quiet", name: "Quiet", noise: "quiet" }),
      ],
    };

    const result = calculateSplit(input);
    const byId = Object.fromEntries(result.rooms.map((r) => [r.id, r]));

    expect(byId["size-large"].deltaFromEqual).toBeGreaterThan(byId["light-great"].deltaFromEqual);
    expect(byId["bath"].deltaFromEqual).toBeGreaterThan(byId["closet-great"].deltaFromEqual);
    expect(byId["bath"].deltaFromEqual).toBeGreaterThan(byId["noise-quiet"].deltaFromEqual);
  });

  it("scores exact sq ft relative to the average across the split", () => {
    const input: SplitInput = {
      totalRent: 1500,
      currency: "$",
      sizeMode: "sqft",
      rooms: [
        room({ id: "a", name: "Room A", sqft: 200 }),
        room({ id: "b", name: "Room B", sqft: 100 }),
      ],
    };

    const result = calculateSplit(input);
    const a = result.rooms.find((r) => r.id === "a")!;
    const b = result.rooms.find((r) => r.id === "b")!;
    expect(a.amount).toBeGreaterThan(b.amount);
  });

  it("produces a human-readable explanation naming the dominant factors", () => {
    const input: SplitInput = {
      totalRent: 2000,
      currency: "$",
      sizeMode: "rough",
      rooms: [
        room({ id: "a", name: "Room A", roughSize: "large", privateBathroom: true }),
        room({ id: "b", name: "Room B", roughSize: "small" }),
      ],
    };

    const result = calculateSplit(input);
    const a = result.rooms.find((r) => r.id === "a")!;
    expect(a.explanation).toMatch(/^\+\$/);
    expect(a.explanation).toContain("private bathroom");
  });

  it("throws on an empty room list", () => {
    expect(() =>
      calculateSplit({ totalRent: 1000, currency: "$", sizeMode: "rough", rooms: [] })
    ).toThrow();
  });
});
