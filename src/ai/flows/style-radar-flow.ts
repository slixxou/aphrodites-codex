
'use server';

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
    const { output } = await ai.generate({
      model: 'openai/llama-3.3-70b-versatile',
      input: input,
      output: { schema: StyleRadarOutputSchema },
      prompt: `Trouve des muses similaires à "{{{targetMuse.name}}}" dans la collection.
      Collection :
      {{#each allMuses}}
      - ID: {{this.id}}, Name: {{this.name}}, Bio: {{this.bio}}, Attributes: {{#each this.attributes}}{{this}}, {{/each}}
      {{/each}}`,
    });

    return output!;
  }
);
