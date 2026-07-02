
'use server';

/**
 * @fileOverview Deep Scout AI Flow - Assistant OSINT Avancé avec Groq.
 * 
 * Ce flux utilise Groq pour une meilleure stabilité du Tool Calling.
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
        error: "Clé SERPER_API_KEY manquante.",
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
    // Utilisation de Groq Llama 3.3 pour la stabilité maximale du Tool Calling
    const { output } = await ai.generate({
      model: 'groq/llama-3.3-70b-versatile', 
      tools: [searchWeb],
      system: `Tu es un agent expert en OSINT (Open Source Intelligence). 
      Ta mission est de reconstituer l'empreinte numérique d'une créatrice.
      
      INSTRUCTIONS :
      1. Utilise l'outil 'searchWeb' pour chercher le nom de la muse sur Instagram, Simpcity, et Babepedia.
      2. Analyse les résultats réels fournis par l'outil.
      3. Identifie les liens probables et les pseudos alternatifs.`,
      prompt: `Effectue une recherche approfondie pour la muse : "${input.query}"`,
      output: { schema: DeepScoutOutputSchema }
    });

    if (!output) {
      throw new Error("L'IA n'a pas pu générer de rapport.");
    }

    return output;
  }
);
