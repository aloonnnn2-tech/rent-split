import { z } from "zod";

export const roughSizeSchema = z.enum(["small", "medium", "large"], { error: "Select a size" });
export const rating3Schema = (label: string) =>
  z.enum(["poor", "average", "great"], { error: `Select ${label}` });
export const noiseSchema = z.enum(["quiet", "average", "noisy"], { error: "Select a noise level" });

const privateBathroomSchema = z
  .enum(["yes", "no"], { error: "Choose yes or no" })
  .transform((v) => v === "yes");

const commonRoomFields = {
  id: z.string().min(1),
  name: z.string().trim().min(1, "Room name is required").max(60, "Keep the room name under 60 characters"),
  naturalLight: rating3Schema("a natural light level"),
  privateBathroom: privateBathroomSchema,
  closetSpace: rating3Schema("a closet/storage level"),
  noise: noiseSchema,
};

const roughRoomSchema = z.object({
  ...commonRoomFields,
  roughSize: roughSizeSchema,
});

const sqftRoomSchema = z.object({
  ...commonRoomFields,
  sqft: z.number({ error: "Enter square footage" }).positive("Square footage must be a positive number"),
});

export const splitInputSchema = z.discriminatedUnion("sizeMode", [
  z.object({
    sizeMode: z.literal("rough"),
    totalRent: z.number({ error: "Total rent must be a positive number" }).positive(
      "Total rent must be a positive number"
    ),
    currency: z.string().trim().min(1, "Pick a currency symbol").max(3),
    rooms: z.array(roughRoomSchema).min(2, "Add at least 2 rooms").max(6, "A split supports at most 6 rooms"),
  }),
  z.object({
    sizeMode: z.literal("sqft"),
    totalRent: z.number({ error: "Total rent must be a positive number" }).positive(
      "Total rent must be a positive number"
    ),
    currency: z.string().trim().min(1, "Pick a currency symbol").max(3),
    rooms: z.array(sqftRoomSchema).min(2, "Add at least 2 rooms").max(6, "A split supports at most 6 rooms"),
  }),
]);

export type SplitInputPayload = z.infer<typeof splitInputSchema>;
