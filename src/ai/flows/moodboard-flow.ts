
'use server';

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const MoodboardInputSchema = z.object({
  name: z.string(),
  attributes: z.array(z.string()),
  bio: z.string(),
});

const MoodboardOutputSchema = z.object({
  colors: z.array(z.string()),
  moodWords: z.array(z.string()),
  suggestedMusic: z.string(),
  description: z.string(),
});

export async function generateMoodboard(input: z.infer<typeof MoodboardInputSchema>) {
  return moodboardFlow(input);
}

const moodboardFlow = ai.defineFlow(
  {
    name: 'moodboardFlow',
    inputSchema: MoodboardInputSchema,
    outputSchema: MoodboardOutputSchema,
  },
  async (input) => {
    const { output } = await ai.generate({
      model: 'openai/llama-3.3-70b-versatile',
      input: input,
      output: { schema: MoodboardOutputSchema },
      prompt: `Crée un moodboard haut de gamme pour cette muse :
      Name: {{{name}}}
      Attributes: {{#each attributes}}{{this}}, {{/each}}
      Bio: {{{bio}}}`,
    });
    return output!;
  }
);
