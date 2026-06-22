'use server';

/**
 * @fileOverview Deep Scout AI Flow - Advanced OSINT Assistant.
 * 
 * Ce flux simule un agent de recherche qui analyse l'empreinte numérique d'une muse
 * à travers les index de recherche pour identifier les liens et plateformes.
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
      Ta mission est de simuler une recherche approfondie sur l'empreinte numérique de la créatrice ou muse nommée "{{{query}}}".
      
      Analyse les patterns de pseudos courants et les index de recherche publics pour identifier ses comptes probables sur :
      - Réseaux Sociaux (Instagram, Twitter, TikTok, Snapchat)
      - Plateformes Privées (OnlyFans, Fansly)
      - Forums et Archives (Simpcity, Reddit, Babepedia)

      Pour chaque lien trouvé, attribue un score de confiance (0-100) basé sur la probabilité que ce soit le compte officiel. 
      Si tu identifies des métadonnées comme la ville ou l'ethnie, inclus-les dans les détails.
      
      Sois précis et factuel. Si tu ne trouves rien de fiable, ne l'invente pas.`,
    });

    const { output } = await prompt(input);
    return output!;
  }
);
