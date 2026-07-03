'use server';

import { ai, groqClient } from '@/ai/genkit';
import { z } from 'genkit';

const StyleRadarInputSchema = z.object({
  targetMuse: z.object({
    id: z.string(),
    name: z.string(),
    bio: z.string(),
    attributes: z.array(z.string()),
  }),
  allMuses: z.array(z.object({
    id: z.string(),
    name: z.string(),
    bio: z.string(),
    attributes: z.array(z.string()),
  })),
});

const StyleRadarOutputSchema = z.object({
  similarIds: z.array(z.string()),
  aestheticMatch: z.string(),
});

export async function findSimilarMuses(input: z.infer<typeof StyleRadarInputSchema>) {
  return styleRadarFlow(input);
}

const styleRadarFlow = ai.defineFlow(
  {
    name: 'styleRadarFlow',
    inputSchema: StyleRadarInputSchema,
    outputSchema: StyleRadarOutputSchema,
  },
  async (input) => {
    // Optimisation : On tronque les bios pour économiser des tokens (TPM limit)
    const prune = (m: any) => ({
      id: m.id,
      n: m.name,
      b: m.bio.substring(0, 100),
      a: m.attributes
    });

    const prunedTarget = prune(input.targetMuse);
    const prunedMuses = input.allMuses
      .filter(m => m.id !== input.targetMuse.id)
      .map(prune);

    const chatCompletion = await groqClient.chat.completions.create({
      messages: [
        { 
          role: 'system', 
          content: `Tu es un expert en esthétique visuelle. Trouve des muses similaires à la cible.
          Retourne un JSON : { "similarIds": ["id1", ...], "aestheticMatch": "style commun" }.`
        },
        { 
          role: 'user', 
          content: `Cible : ${JSON.stringify(prunedTarget)}
          Collection : ${JSON.stringify(prunedMuses)}` 
        }
      ],
      model: 'llama-3.3-70b-versatile',
      response_format: { type: 'json_object' },
    });

    const content = chatCompletion.choices[0].message.content;
    if (!content) throw new Error("Erreur de radar de style.");

    return JSON.parse(content) as z.infer<typeof StyleRadarOutputSchema>;
  }
);
