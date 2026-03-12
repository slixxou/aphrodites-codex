
'use server';

/**
 * @fileOverview Moodboard generation agent.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const MoodboardInputSchema = z.object({
  name: z.string(),
  attributes: z.array(z.string()),
  bio: z.string(),
});
export type MoodboardInput = z.infer<typeof MoodboardInputSchema>;

const MoodboardOutputSchema = z.object({
  colors: z.array(z.string()).describe('A list of 5 hex color codes representing the palette.'),
  moodWords: z.array(z.string()).describe('3-5 evocative mood words.'),
  suggestedMusic: z.string().describe('A musical style or specific instrument suggestion.'),
  description: z.string().describe('A short atmospheric description of the vibe.'),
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
    const prompt = ai.definePrompt({
      name: 'moodboardPrompt',
      input: { schema: MoodboardInputSchema },
      output: { schema: MoodboardOutputSchema },
      prompt: `Analyze the following muse profile and create a high-end moodboard.
      Name: {{{name}}}
      Attributes: {{#each attributes}}{{this}}, {{/each}}
      Bio: {{{bio}}}
      
      Provide a sophisticated color palette (hex codes), evocative words, a musical vibe, and a cinematic description.`,
    });

    const { output } = await prompt(input);
    return output!;
  }
);
