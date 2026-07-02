
'use server';

/**
 * @fileOverview Suggestion d'attributs via Groq Llama 3.2 Vision.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const SuggestAttributesInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo as a data URI."
    ),
});
export type SuggestAttributesInput = z.infer<typeof SuggestAttributesInputSchema>;

const SuggestAttributesOutputSchema = z.object({
  suggestedAttributes: z
    .array(z.string())
    .describe('An array of suggested attributes based on the profile picture.'),
});
export type SuggestAttributesOutput = z.infer<typeof SuggestAttributesOutputSchema>;

export async function suggestAttributes(input: SuggestAttributesInput): Promise<SuggestAttributesOutput> {
  return suggestAttributesFlow(input);
}

const suggestAttributesFlow = ai.defineFlow(
  {
    name: 'suggestAttributesFlow',
    inputSchema: SuggestAttributesInputSchema,
    outputSchema: SuggestAttributesOutputSchema,
  },
  async input => {
    // Utilisation de Llama 3.2 Vision sur Groq pour l'analyse d'image ultra-rapide
    const { output } = await ai.generate({
      model: 'groq/llama-3.2-11b-vision-preview',
      prompt: [
        { text: `Analyse cette photo et retourne les attributs visuels correspondants parmi cette liste :
      - Hair: blonde, brunette, redhead, ginger, black_hair
      - Hairstyles: bangs, long_hair, short_hair, curly_hair, straight_hair, ponytail
      - Eyes: blue_eyes, green_eyes, brown_eyes, hazel_eyes
      - Physique: athletic, curvy, slim, petite, tall
      - Bust: large_bust, medium_bust, small_bust
      - Ethnicity: caucasian, asian, latina, black, middle_eastern, indian
      - Features: freckles, glasses, tattoos, piercings` },
        { media: { url: input.photoDataUri } }
      ],
      output: { schema: SuggestAttributesOutputSchema },
    });
    return output!;
  }
);
