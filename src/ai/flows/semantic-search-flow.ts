
'use server';

/**
 * @fileOverview Semantic search agent for finding muses based on vibe.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const SemanticSearchInputSchema = z.object({
  query: z.string().describe('The user search query (e.g. "mysterious eyes").'),
  muses: z.array(z.object({
    id: z.string(),
    name: z.string(),
    bio: z.string(),
    attributes: z.array(z.string()),
  })).describe('The list of muses to search through.'),
});
export type SemanticSearchInput = z.infer<typeof SemanticSearchInputSchema>;

const SemanticSearchOutputSchema = z.object({
  matchedIds: z.array(z.string()).describe('The IDs of the muses that match the query.'),
  explanation: z.string().describe('A brief explanation of why these matches were chosen.'),
});
export type SemanticSearchOutput = z.infer<typeof SemanticSearchOutputSchema>;

export async function semanticSearch(input: SemanticSearchInput): Promise<SemanticSearchOutput> {
  return semanticSearchFlow(input);
}

const semanticSearchFlow = ai.defineFlow(
  {
    name: 'semanticSearchFlow',
    inputSchema: SemanticSearchInputSchema,
    outputSchema: SemanticSearchOutputSchema,
  },
  async (input) => {
    const prompt = ai.definePrompt({
      name: 'semanticSearchPrompt',
      input: { schema: SemanticSearchInputSchema },
      output: { schema: SemanticSearchOutputSchema },
      prompt: `You are an AI specialized in understanding "vibes" and artistic descriptions. 
      Analyze the query: "{{{query}}}" and find the muses from the list that best match this description based on their names, bios, and attributes.
      
      Muses:
      {{#each muses}}
      - ID: {{this.id}}, Name: {{this.name}}, Bio: {{this.bio}}, Attributes: {{#each this.attributes}}{{this}}, {{/each}}
      {{/each}}
      
      Return the IDs of the best matches (up to 5) and a short elegant explanation in French.`,
    });

    const { output } = await prompt(input);
    return output!;
  }
);
