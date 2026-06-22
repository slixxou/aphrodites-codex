'use server';

/**
 * @fileOverview Deep Scout AI Flow - Advanced OSINT Assistant.
 * 
 * Ce flux simule un agent de recherche qui analyse l'empreinte numérique d'une muse
 * à travers les patterns de pseudos et sa connaissance du web pour identifier les liens.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const DeepScoutInputSchema = z.object({
  query: z.string().describe('Le nom de la muse à rechercher.'),
});

const DeepScoutOutputSchema = z.object({
  findings: z.array(z.object({
    platform: z.string().describe('Le nom de la plateforme (ex: Instagram, Simpcity).'),
    url: z.string().describe('L\'URL identifiée.'),
    confidence: z.number().min(0).max(100).describe('Score de confiance sur l\'authenticité.'),
    details: z.string().describe('Bref détail sur le contenu trouvé.'),
    tags: z.array(z.string()).optional(),
  })),
  summary: z.string().describe('Résumé de l\'analyse globale.'),
  suggestedBio: z.string().optional().describe('Une bio courte générée à partir des trouvailles.'),
  suggestedAttributes: z.array(z.string()).optional().describe('Attributs détectés durant le scan.'),
});

export type DeepScoutOutput = z.infer<typeof DeepScoutOutputSchema>;

export async function deepScout(input: z.infer<typeof DeepScoutInputSchema>): Promise<DeepScoutOutput> {
  return deepScoutFlow(input);
}

const deepScoutFlow = ai.defineFlow(
  {
    name: 'deepScoutFlow',
    inputSchema: DeepScoutInputSchema,
    outputSchema: DeepScoutOutputSchema,
  },
  async (input) => {
    const prompt = ai.definePrompt({
      name: 'deepScoutPrompt',
      input: { schema: DeepScoutInputSchema },
      output: { schema: DeepScoutOutputSchema },
      prompt: `Tu es un agent expert en OSINT (Open Source Intelligence). 
      Ta mission est de reconstituer l'empreinte numérique de la créatrice nommée "{{{query}}}".
      
      Utilise ta connaissance approfondie du web pour identifier ses comptes probables. 
      Ne te contente pas d'ajouter le nom au bout d'une URL. Réfléchis aux pseudos alternatifs (ex: doubler une lettre, ajouter 'real', etc.) souvent utilisés dans cette industrie.

      Cibles prioritaires :
      - Réseaux Sociaux : Instagram, Twitter (X), TikTok, Snapchat.
      - Plateformes Spécialisées : OnlyFans, Fansly, Babepedia, FamousBirthdays.
      - Forums : Simpcity (recherche les threads spécifiques), Reddit.

      Pour chaque résultat :
      1. Donne l'URL exacte.
      2. Attribue un score de confiance (0-100).
      3. Explique POURQUOI ce lien est pertinent dans les détails.

      Inclus également :
      - Un résumé analytique.
      - Une courte bio factuelle basée sur tes trouvailles.
      - Une liste d'attributs visuels (blonde, brunette, etc.) que tu as identifiés.`,
    });

    const { output } = await prompt(input);
    return output!;
  }
);
