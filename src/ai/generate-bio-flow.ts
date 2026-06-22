'use server';

/**
 * @fileOverview A bio generation AI agent focused on factual, technical and informative content.
 * 
 * - generateBio - A function that handles the bio generation process.
 * - GenerateBioInput - The input type for the generateBio function.
 * - GenerateBioOutput - The return type for the generateBio function.
 */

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

const prompt = ai.definePrompt({
  name: 'generateBioPrompt',
  input: {schema: GenerateBioInputSchema},
  output: {schema: GenerateBioOutputSchema},
  prompt: `You are a high-end data analyst for a prestigious photography and talent codex.
Generate a strictly INFORMATIVE, FACTUAL, and TECHNICAL biography for "{{{name}}}".

The output must avoid all poetic, flowery, or admiring language. Use the style of professional databases like FamousBirthdays or Babepedia.

STRUCTURE OF THE OUTPUT:
1. Summary: Start with a clear identification (Age, profession, physical attributes like eye color, hair type, and distinctive features).
2. Career & Impact: Detail their professional path, milestones, and platforms where they are active.
3. Social Reach: Mention follower counts and social media presence (TikTok, Twitter, Instagram, Snapchat, etc.) if available.
4. Geography: State their origin (Nationality, State, City).
5. Categories: List the themes or niches they are associated with (e.g., Cosplay, Lifestyle, Petite, Fashion, etc.).
6. Links: Include public social media links if they can be reliably identified.

INSTRUCTIONS:
- Prioritize real, verifiable information from public records and official profiles.
- If data is scarce, provide a professional summary based on industry standards for their specific niche.
- Ensure the tone remains neutral and encyclopedia-like.
`,
});

const generateBioFlow = ai.defineFlow(
  {
    name: 'generateBioFlow',
    inputSchema: GenerateBioInputSchema,
    outputSchema: GenerateBioOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
