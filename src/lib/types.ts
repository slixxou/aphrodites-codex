
import { z } from "zod";

export const ATTRIBUTE_CATEGORIES = {
  hair: ["blonde", "brunette", "redhead", "ginger", "black_hair"],
  hairstyles: ["bangs", "long_hair", "short_hair", "curly_hair", "straight_hair", "ponytail"],
  eyes: ["blue_eyes", "green_eyes", "brown_eyes", "hazel_eyes"],
  bust: ["large_bust", "medium_bust", "small_bust"],
  physique: ["athletic", "curvy", "slim", "petite", "tall"],
  ethnicity: ["caucasian", "asian", "latina", "black", "middle_eastern", "indian"],
  features: ["freckles", "glasses", "tattoos", "piercings"],
} as const;

export type AttributeCategory = keyof typeof ATTRIBUTE_CATEGORIES;
export type Attribute = (typeof ATTRIBUTE_CATEGORIES)[AttributeCategory][number];

export const ALL_ATTRIBUTES = Object.values(ATTRIBUTE_CATEGORIES).flat() as Attribute[];

export const ProfileSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  otherPseudos: z.string().optional(),
  imageUrl: z.string().url({ message: "A valid image is required." }),
  bannerImageUrl: z.string().url().optional().or(z.literal("")),
  attributes: z.array(z.enum(ALL_ATTRIBUTES)).optional(),
  bio: z.string().optional(),
  countryCode: z.string().optional(),
  secondaryCountryCode: z.string().optional(),
  instagram: z.string().optional(),
  simpcity: z.string().optional(),
  privateNotes: z.string().optional(),
});

export type ProfileFormValues = z.infer<typeof ProfileSchema>;

export type Profile = {
  id: string;
  name: string;
  otherPseudos?: string;
  imageUrl: string;
  bannerImageUrl?: string;
  attributes: Attribute[];
  imageHint?: string;
  potential: boolean;
  bio?: string;
  countryCode?: string;
  secondaryCountryCode?: string;
  position: number;
  userId: string;
  instagram?: string;
  simpcity?: string;
  privateNotes?: string;
  createdAt?: any;
};

export type Album = {
  id: string;
  title: string;
  description?: string;
  coverUrl: string;
  profileIds: string[];
  createdAt: any;
};

export type EditorialPost = {
  id: string;
  profileId: string;
  imageUrl: string;
  caption: string;
  tags?: string[];
  createdAt: any;
};

export function formatAttribute(attribute: string) {
  return attribute.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());
}

export function isProfilePerfect(p: Profile): boolean {
  return !!(
    p.name &&
    p.bio &&
    p.bio.length > 20 &&
    p.countryCode &&
    p.bannerImageUrl &&
    p.attributes &&
    p.attributes.length > 0 &&
    (p.instagram || p.simpcity)
  );
}
