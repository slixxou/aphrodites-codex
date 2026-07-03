'use server';

/**
 * @fileOverview Deep Scout AI Flow - Assistant OSINT Avancé via Groq.
 */

import { ai, groqClient } from '@/ai/genkit';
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
  })).describe('Liste des trouvailles numériques.'),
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
    // Appel direct à Groq via le client OpenAI pour une stabilité maximale
    const chatCompletion = await groqClient.chat.completions.create({
      messages: [
        { 
          role: 'system', 
          content: `Tu es un agent expert en OSINT (Open Source Intelligence). 
          Ta mission est de reconstituer l'empreinte numérique d'une créatrice.
          Analyse le web (virtuellement) pour trouver Instagram, Simpcity, et Babepedia.
          
          IMPORTANT: Tu DOIS retourner un objet JSON avec EXACTEMENT ces clés (en anglais):
          - "findings": (tableau d'objets avec platform, url, confidence, details)
          - "summary": (string)
          - "suggestedBio": (string, optionnel)
          - "suggestedAttributes": (tableau de strings, optionnel)
          
          Ne traduis JAMAIS les clés "findings" ou "summary".`
        },
        { role: 'user', content: `Effectue une recherche approfondie pour la muse : "${input.query}"` }
      ],
      model: 'llama-3.3-70b-versatile',
      response_format: { type: 'json_object' },
    });

    const content = chatCompletion.choices[0].message.content;
    if (!content) {
      throw new Error("L'IA n'a pas pu générer de rapport.");
    }

    const result = JSON.parse(content);

    // Patch de sécurité si l'IA utilise des clés françaises par erreur
    const finalResult = {
      findings: result.findings || result.trouvailles || result.resultats || [],
      summary: result.summary || result.resume || result.analyse || "Scan terminé.",
      suggestedBio: result.suggestedBio || result.bio || "",
      suggestedAttributes: result.suggestedAttributes || result.attributs || []
    };

    return finalResult as DeepScoutOutput;
  }
);
