
'use server';

import { ai } from '@/ai/genkit';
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
    const { output } = await ai.generate({
      model: 'openai/llama-3.3-70b-versatile',
      input: input,
      output: { schema: SemanticSearchOutputSchema },
      prompt: `Analyse la requête : "{{{query}}}" et trouve les muses qui correspondent le mieux dans la collection fournie.
      
      Muses disponibles :
      {{#each muses}}
      - ID: {{this.id}}, Name: {{this.name}}, Bio: {{this.bio}}, Attributes: {{#each this.attributes}}{{this}}, {{/each}}
      {{/each}}
      
      Retourne uniquement les IDs des muses les plus pertinentes et une explication élégante en français justifiant ce choix.`,
    });

    return output!;
  }
);
