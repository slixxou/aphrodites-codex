
'use server';

/**
 * @fileOverview AI flow to detect potential duplicate muses in the codex.
 */

import { ai } from '@/ai/genkit';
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
    const prompt = ai.definePrompt({
      name: 'duplicateDetectionPrompt',
      input: { schema: DuplicateDetectionInputSchema },
      output: { schema: DuplicateDetectionOutputSchema },
      prompt: `You are a data integrity assistant for a high-end photography codex.
      Check if the new muse name "{{{newName}}}" is a potential duplicate of any existing muses.
      Look for exact matches, variations in spelling, or very similar names.
      
      Existing Muses:
      {{#each existingMuses}}
      - ID: {{this.id}}, Name: {{this.name}}
      {{/each}}
      
      Return if it's a potential duplicate and which ID it might match.`,
    });

    const { output } = await prompt(input);
    return output!;
  }
);
