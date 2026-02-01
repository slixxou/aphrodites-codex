"use server";

import type { Attribute } from "@/lib/types";
import { ALL_ATTRIBUTES } from "@/lib/types";

// This is a mock AI function. In a real scenario, this would involve
// a call to a GenAI model with the image data to get attribute suggestions.
export async function suggestAttributes(
  imageUrl: string
): Promise<Attribute[]> {
  console.log("AI is analyzing image:", imageUrl);

  // Simulate network latency and AI processing time
  await new Promise((resolve) => setTimeout(resolve, 1500));

  // Simulate a pseudo-random result based on the image URL
  const seed = imageUrl
    .split("")
    .reduce((acc, char) => acc + char.charCodeAt(0), 0);

  const suggested: Attribute[] = [];
  const numSuggestions = (seed % 3) + 1; // Suggest 1 to 3 attributes

  for (let i = 0; i < numSuggestions; i++) {
    const attrIndex = (seed + i * 3) % ALL_ATTRIBUTES.length;
    const suggestion = ALL_ATTRIBUTES[attrIndex];
    if (!suggested.includes(suggestion)) {
      suggested.push(suggestion);
    }
  }

  console.log("AI suggested:", suggested);
  return suggested;
}
