'use server';

/**
 * @fileOverview A bio generation AI agent focused on factual and informative content.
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
  prompt: `Generate an informative, factual, and professional biography for {{{name}}}.

Prioritize real, verifiable information found in public records, official websites, and recognized social media profiles. The biography should focus on career milestones, professional achievements, and public persona details.

The tone must be neutral and informative, reading like a professional resume summary or a Wikipedia introduction. Avoid poetic, flowery, or overly admiring language. 

If the person is a recognized public figure or model, provide accurate data regarding their career and impact. If the name is not specifically recognized, create a plausible and professional biography based on industry standards for someone in that field. 

The biography should be at least two paragraphs long and well-structured. Do not mention that the information might be fictional if data is scarce.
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
