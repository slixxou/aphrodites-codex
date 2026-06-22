'use server';

/**
 * @fileOverview Deep Scout AI Flow - Advanced OSINT Assistant.
 * 
 * Ce flux utilise désormais un outil de recherche web réel (Tool Calling) 
 * pour identifier l'empreinte numérique d'une muse en temps réel.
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

/**
 * Outil de recherche web via l'API Serper.dev
 */
const searchWeb = ai.defineTool(
  {
    name: 'searchWeb',
    description: 'Recherche des informations réelles et à jour sur le web via Google Search.',
    inputSchema: z.object({ query: z.string() }),
    outputSchema: z.any(),
  },
  async (input) => {
    const apiKey = process.env.SERPER_API_KEY;
    if (!apiKey) {
      return { 
        error: "La clé API 'SERPER_API_KEY' est manquante dans le fichier .env. L'IA doit simuler les résultats basés sur ses connaissances.",
        status: "disconnected"
      };
    }

    try {
      const response = await fetch('https://google.serper.dev/search', {
        method: 'POST',
        headers: {
          'X-API-KEY': apiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ q: input.query }),
      });
      
      if (!response.ok) throw new Error('Erreur réseau Serper');
      return await response.json();
    } catch (error) {
      return { error: "Impossible de joindre le service de recherche.", status: "error" };
    }
  }
);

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
    // Utilisation de ai.generate pour permettre l'utilisation des outils (Tool Calling)
    // Mise à jour vers Gemini 2.5 Flash pour une performance accrue
    const { output } = await ai.generate({
      model: 'googleai/gemini-2.5-flash', 
      tools: [searchWeb],
      system: `Tu es un agent expert en OSINT (Open Source Intelligence). 
      Ta mission est de reconstituer l'empreinte numérique d'une créatrice.
      
      INSTRUCTIONS :
      1. Utilise l'outil 'searchWeb' pour chercher le nom de la muse sur différentes plateformes (Instagram, Twitter, Simpcity, Babepedia, etc.).
      2. Analyse les résultats réels fournis par l'outil. Ne te contente pas de deviner.
      3. Si l'outil retourne une erreur de clé manquante, préviens l'utilisateur dans le résumé mais fournis une analyse basée sur tes connaissances.
      4. Identifie les liens probables, les pseudos alternatifs et calcule un score de confiance.
      
      PLATEFORMES CIBLES :
      - Réseaux Sociaux : Instagram, Twitter (X), TikTok.
      - Forums/Sites Spécialisés : Simpcity, Babepedia, Reddit.
      - Plateformes Privées : OnlyFans, Fansly.`,
      prompt: `Effectue une recherche approfondie pour la muse : "${input.query}"`,
      output: { schema: DeepScoutOutputSchema }
    });

    if (!output) {
      throw new Error("L'IA n'a pas pu générer de rapport.");
    }

    return output;
  }
);
