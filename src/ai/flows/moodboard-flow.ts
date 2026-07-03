'use server';

import { ai, groqClient } from '@/ai/genkit';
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
    const chatCompletion = await groqClient.chat.completions.create({
      messages: [
        { 
          role: 'system', 
          content: `Crée un moodboard artistique et haut de gamme. 
          Retourne un JSON avec colors (5 hex codes), moodWords (5 mots), suggestedMusic, et description.`
        },
        { 
          role: 'user', 
          content: `Muse : ${input.name}
          Attributs : ${input.attributes.join(', ')}
          Bio : ${input.bio}` 
        }
      ],
      model: 'llama-3.3-70b-versatile',
      response_format: { type: 'json_object' },
    });

    const content = chatCompletion.choices[0].message.content;
    if (!content) throw new Error("Erreur de génération de moodboard.");

    return JSON.parse(content) as z.infer<typeof MoodboardOutputSchema>;
  }
);
