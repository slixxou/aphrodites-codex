'use server';

import { ai, groqClient } from '@/ai/genkit';
import { z } from 'genkit';

const SemanticSearchInputSchema = z.object({
  query: z.string().describe('The user search query.'),
  muses: z.array(z.object({
    id: z.string(),
    name: z.string(),
    bio: z.string(),
    attributes: z.array(z.string()),
  })),
});

const SemanticSearchOutputSchema = z.object({
  matchedIds: z.array(z.string()),
  explanation: z.string(),
});

export async function semanticSearch(input: z.infer<typeof SemanticSearchInputSchema>) {
  return semanticSearchFlow(input);
}

const semanticSearchFlow = ai.defineFlow(
  {
    name: 'semanticSearchFlow',
    inputSchema: SemanticSearchInputSchema,
    outputSchema: SemanticSearchOutputSchema,
  },
  async (input) => {
    // Optimisation : On tronque les bios et on utilise des clés courtes pour économiser des tokens
    const prunedMuses = input.muses.map(m => ({
      id: m.id,
      n: m.name,
      b: m.bio.substring(0, 100) + (m.bio.length > 100 ? '...' : ''),
      a: m.attributes
    }));

    const chatCompletion = await groqClient.chat.completions.create({
      messages: [
        { 
          role: 'system', 
          content: `Tu es un assistant de recherche expert. Trouve les muses les plus pertinentes pour la requête.
          Sois ultra-précis. Retourne un JSON strict : { "matchedIds": ["id1", ...], "explanation": "raison" }.`
        },
        { 
          role: 'user', 
          content: `Requête : "${input.query}"
          Muses : ${JSON.stringify(prunedMuses)}` 
        }
      ],
      model: 'llama-3.3-70b-versatile',
      response_format: { type: 'json_object' },
    });

    const content = chatCompletion.choices[0].message.content;
    if (!content) throw new Error("Erreur de génération de recherche.");

    return JSON.parse(content) as z.infer<typeof SemanticSearchOutputSchema>;
  }
);
