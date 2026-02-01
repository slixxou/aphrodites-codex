import type { Profile, Attribute } from "./types";
import { PlaceHolderImages } from "./placeholder-images";

const baseProfiles: {
  id: string;
  name: string;
  attributes: Attribute[];
}[] = [
  {
    id: "1",
    name: "Eleonora",
    attributes: ["blonde", "blue_eyes"],
  },
  {
    id: "2",
    name: "Seraphina",
    attributes: ["redhead", "green_eyes"],
  },
  {
    id: "3",
    name: "Isla",
    attributes: ["ginger"],
  },
  {
    id: "4",
    name: "Genevieve",
    attributes: ["brunette", "brown_eyes"],
  },
  {
    id: "5",
    name: "Katarina",
    attributes: ["black_hair"],
  },
  {
    id: "6",
    name: "Fiora",
    attributes: ["brunette", "green_eyes"],
  },
  {
    id: "7",
    name: "Victoria",
    attributes: ["blonde", "brown_eyes"],
  },
  {
    id: "8",
    name: "Liliana",
    attributes: ["black_hair", "blue_eyes"],
  },
];

export const initialProfiles: Profile[] = baseProfiles.map((p) => {
  const placeholder = PlaceHolderImages.find((img) => img.id === p.id);

  if (!placeholder) {
    // This should not happen if data is consistent, but it's a safe fallback.
    return {
      ...p,
      imageUrl: `https://picsum.photos/seed/fallback${p.id}/400/600`,
    };
  }

  return {
    ...p,
    imageUrl: placeholder.imageUrl,
    imageHint: placeholder.imageHint,
  };
});
