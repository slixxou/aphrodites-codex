import { z } from "zod";

export const ATTRIBUTES = [
  "blonde",
  "brunette",
  "redhead",
  "ginger",
  "black_hair",
  "blue_eyes",
  "green_eyes",
  "brown_eyes",
] as const;
export type Attribute = (typeof ATTRIBUTES)[number];

export const ProfileSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  imageUrl: z.string().url({ message: "A valid image is required." }),
  attributes: z.array(z.enum(ATTRIBUTES)).optional(),
});

export type Profile = {
  id: string;
  name: string;
  imageUrl: string;
  attributes: Attribute[];
  imageHint?: string;
};

export function formatAttribute(attribute: string) {
  return attribute.replace(/_/g, " ").replace(/\b\w/g, l => l.toUpperCase());
}
