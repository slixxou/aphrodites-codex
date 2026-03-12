
'use server';

/**
 * @fileOverview Style Radar AI agent to find similar muses.
 */

import { ai } from '@/ai/genkit';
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
export type StyleRadarInput = z.infer<typeof StyleRadarInputSchema>;

const StyleRadarOutputSchema = z.object({
  similarIds: z.array(z.string()).describe('The IDs of the muses that share a similar aesthetic.'),
  aestheticMatch: z.string().describe('A short description of the shared aesthetic (e.g. "Minimalist Elegance").'),
});
export type StyleRadarOutput = z.infer<typeof StyleRadarOutputSchema>;

export async function findSimilarMuses(input: StyleRadarInput): Promise<StyleRadarOutput> {
  return styleRadarFlow(input);
}

const styleRadarFlow = ai.defineFlow(
  {
    name: 'styleRadarFlow',
    inputSchema: StyleRadarInputSchema,
    outputSchema: StyleRadarOutputSchema,
  },
  async (input) => {
    const prompt = ai.definePrompt({
      name: 'styleRadarPrompt',
      input: { schema: StyleRadarInputSchema },
      output: { schema: StyleRadarOutputSchema },
      prompt: `You are an expert art director and fashion stylist. 
      Analyze the target muse: "{{{targetMuse.name}}}" (Attributes: {{#each targetMuse.attributes}}{{this}}, {{/each}}).
      
      Browse the collection and find up to 3 other muses that share a strong aesthetic "vibe" or visual style.
      
      Collection:
      {{#each allMuses}}
      {{#if (ne this.id ../targetMuse.id)}}
      - ID: {{this.id}}, Name: {{this.name}}, Bio: {{this.bio}}, Attributes: {{#each this.attributes}}{{this}}, {{/each}}
      {{/if}}
      {{/each}}
      
      Return their IDs and name the common aesthetic they share in a short, elegant French phrase.`,
    });

    const { output } = await prompt(input);
    return output!;
  }
);
