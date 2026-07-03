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
    const chatCompletion = await groqClient.chat.completions.create({
      messages: [
        { 
          role: 'system', 
          content: `Tu es un assistant de recherche expert pour un codex de photographie. 
          Analyse la requête de l'utilisateur et trouve les muses les plus pertinentes.
          Retourne un JSON strict avec matchedIds (tableau de strings) et explanation (string).`
        },
        { 
          role: 'user', 
          content: `Requête : "${input.query}"
          
          Muses disponibles :
          ${JSON.stringify(input.muses, null, 2)}` 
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
