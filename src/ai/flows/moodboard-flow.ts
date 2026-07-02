'use server';

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const MoodboardInputSchema = z.object({
  name: z.string(),
  attributes: z.array(z.string()),
  bio: z.string(),
});
export type MoodboardInput = z.infer<typeof MoodboardInputSchema>;

const MoodboardOutputSchema = z.object({
  colors: z.array(z.string()).describe('A list of 5 hex color codes.'),
  moodWords: z.array(z.string()).describe('3-5 evocative mood words.'),
  suggestedMusic: z.string().describe('Musical vibe.'),
  description: z.string().describe('Short atmospheric description.'),
});
export type MoodboardOutput = z.infer<typeof MoodboardOutputSchema>;

export async function generateMoodboard(input: MoodboardInput): Promise<MoodboardOutput> {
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
      model: 'googleai/gemini-1.5-flash-8b',
      input: input,
      output: { schema: MoodboardOutputSchema },
      prompt: `Analyze the following muse profile and create a high-end moodboard.
      Name: {{{name}}}
      Attributes: {{#each attributes}}{{this}}, {{/each}}
      Bio: {{{bio}}}`,
    });
    return output!;
  }
);
