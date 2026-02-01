'use server';

/**
 * @fileOverview AI-powered attribute suggestion flow.
 * 
 * - suggestAttributes - A function that suggests attributes based on a profile picture.
 * - SuggestAttributesInput - The input type for the suggestAttributes function.
 * - SuggestAttributesOutput - The return type for the suggestAttributes function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestAttributesInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a woman's face, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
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

const prompt = ai.definePrompt({
  name: 'suggestAttributesPrompt',
  input: {schema: SuggestAttributesInputSchema},
  output: {schema: SuggestAttributesOutputSchema},
  prompt: `You are an expert in image recognition and human attributes.

Based on the provided profile picture, suggest a list of relevant attributes that describe the woman in the image.
Consider attributes from the following categories:
- Hair color (blonde, brunette, redhead, ginger, black_hair)
- Eye color (blue_eyes, green_eyes, brown_eyes, hazel_eyes)
- Physique (athletic, curvy, slim, petite, tall)
- Bust (large_bust, medium_bust, small_bust)
- Ethnicity (caucasian, asian, latina, black, middle_eastern, indian)
- Body Art (tattoos, piercings)
Return the attributes as a simple array of strings, using the exact attribute names provided.

Photo: {{media url=photoDataUri}}
  `, config: {
    safetySettings: [
      {
        category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
        threshold: 'BLOCK_NONE',
      },
      {
        category: 'HARM_CATEGORY_HARASSMENT',
        threshold: 'BLOCK_NONE',
      },
      {
        category: 'HARM_CATEGORY_HATE_SPEECH',
        threshold: 'BLOCK_NONE',
      },
      {
        category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
        threshold: 'BLOCK_NONE',
      }
    ]
  }
});

const suggestAttributesFlow = ai.defineFlow(
  {
    name: 'suggestAttributesFlow',
    inputSchema: SuggestAttributesInputSchema,
    outputSchema: SuggestAttributesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
