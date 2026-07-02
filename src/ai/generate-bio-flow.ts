
'use server';

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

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
    // Utilisation de Llama 3.3 70B via Groq pour une génération textuelle factuelle et élégante
    const { output } = await ai.generate({
      model: 'groq/llama-3.3-70b-versatile',
      input: input,
      output: { schema: GenerateBioOutputSchema },
      prompt: `Génère une biographie technique et factuelle pour la muse "{{{name}}}". 
      Évite tout langage poétique. Concentre-toi sur le physique, la carrière et l'influence sociale.`,
    });
    return output!;
  }
);
