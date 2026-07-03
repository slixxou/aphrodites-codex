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
    const chatCompletion = await groqClient.chat.completions.create({
      messages: [
        { 
          role: 'system', 
          content: `Tu es un expert en esthétique visuelle. Trouve des muses similaires.
          Retourne un JSON avec similarIds (tableau de strings) et aestheticMatch (string court).`
        },
        { 
          role: 'user', 
          content: `Cible : ${JSON.stringify(input.targetMuse)}
          Collection : ${JSON.stringify(input.allMuses)}` 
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
