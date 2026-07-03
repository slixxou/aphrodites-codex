'use server';

/**
 * @fileOverview AI flow to detect potential duplicate muses in the codex via Groq.
 */

import { ai, groqClient } from '@/ai/genkit';
import { z } from 'genkit';

const DuplicateDetectionInputSchema = z.object({
  newName: z.string(),
  existingMuses: z.array(z.object({
    id: z.string(),
    name: z.string(),
  })),
});

const DuplicateDetectionOutputSchema = z.object({
  isPotentialDuplicate: z.boolean(),
  matchingId: z.string().optional(),
  reason: z.string().optional(),
});

export async function detectDuplicate(input: z.infer<typeof DuplicateDetectionInputSchema>) {
  return duplicateDetectionFlow(input);
}

const duplicateDetectionFlow = ai.defineFlow(
  {
    name: 'duplicateDetectionFlow',
    inputSchema: DuplicateDetectionInputSchema,
    outputSchema: DuplicateDetectionOutputSchema,
  },
  async (input) => {
    const chatCompletion = await groqClient.chat.completions.create({
      messages: [
        { 
          role: 'system', 
          content: `Tu es un assistant d'intégrité de données. Vérifie si le nouveau nom est un doublon.
          Retourne un JSON : { "isPotentialDuplicate": boolean, "matchingId": string|null, "reason": string }.`
        },
        { 
          role: 'user', 
          content: `Nouveau nom : "${input.newName}"
          Muses existantes : ${JSON.stringify(input.existingMuses)}` 
        }
      ],
      model: 'llama-3.3-70b-versatile',
      response_format: { type: 'json_object' },
    });

    const content = chatCompletion.choices[0].message.content;
    if (!content) throw new Error("Erreur de détection de doublons.");

    return JSON.parse(content) as z.infer<typeof DuplicateDetectionOutputSchema>;
  }
);
