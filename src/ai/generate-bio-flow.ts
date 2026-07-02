'use server';

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateBioInputSchema = z.object({
  name: z.string().describe('The name of the person to generate a bio for.'),
});
export type GenerateBioInput = z.infer<typeof GenerateBioInputSchema>;

const GenerateBioOutputSchema = z.object({
  bio: z.string().describe('The generated biography.'),
});
export type GenerateBioOutput = z.infer<typeof GenerateBioOutputSchema>;

export async function generateBio(input: GenerateBioInput): Promise<GenerateBioOutput> {
  return generateBioFlow(input);
}

const generateBioFlow = ai.defineFlow(
  {
    name: 'generateBioFlow',
    inputSchema: GenerateBioInputSchema,
    outputSchema: GenerateBioOutputSchema,
  },
  async input => {
    const {output} = await ai.generate({
      model: 'googleai/gemini-1.5-flash-8b',
      input: input,
      output: { schema: GenerateBioOutputSchema },
      prompt: `You are a high-end data analyst for a prestigious photography and talent codex.
      Generate a strictly INFORMATIVE, FACTUAL, and TECHNICAL biography for "{{{name}}}".

      The output must avoid all poetic, flowery, or admiring language.

      STRUCTURE:
      1. Summary: Age, physical attributes, distinctive features.
      2. Career: Details on platforms and professional path.
      3. Social Reach: Follower counts and presence.
      4. Geography: Origin and nationality.
      5. Categories: Associated themes.`,
    });
    return output!;
  }
);
