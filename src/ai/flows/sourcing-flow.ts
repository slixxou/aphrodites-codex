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
    url: z.string().nullable().describe('L\'URL identifiée.'),
    confidence: z.number().min(0).max(100).describe('Score de confiance sur l\'authenticité (0-100).'),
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
    const chatCompletion = await groqClient.chat.completions.create({
      messages: [
        { 
          role: 'system', 
          content: `Tu es un agent expert en OSINT (Open Source Intelligence). 
          Ta mission est de reconstituer l'empreinte numérique d'une créatrice.
          Analyse le web pour trouver Instagram, Simpcity, et Babepedia.
          
          CONSIGNES STRICTES :
          1. Retourne un objet JSON avec les clés : "findings", "summary", "suggestedBio", "suggestedAttributes".
          2. Pour chaque item dans "findings", "url" doit être une chaîne (ou null si non trouvé).
          3. "confidence" doit être un nombre entre 0 et 100 (ex: 85, pas 0.85).
          4. "details" doit expliquer pourquoi tu penses que c'est le bon profil.`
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

    const rawResult = JSON.parse(content);

    // Normalisation et Patch de sécurité pour la validation Genkit
    const sanitizedFindings = (rawResult.findings || rawResult.trouvailles || []).map((f: any) => ({
      platform: f.platform || f.plateforme || "Inconnue",
      url: f.url || null,
      // Si l'IA renvoie 0.9 au lieu de 90, on multiplie par 100
      confidence: typeof f.confidence === 'number' 
        ? (f.confidence <= 1 && f.confidence > 0 ? f.confidence * 100 : f.confidence) 
        : 50,
      details: f.details || f.description || "Aucun détail fourni.",
      tags: Array.isArray(f.tags) ? f.tags : []
    }));

    return {
      findings: sanitizedFindings,
      summary: rawResult.summary || rawResult.resume || "Analyse terminée.",
      suggestedBio: rawResult.suggestedBio || rawResult.bio || "",
      suggestedAttributes: Array.isArray(rawResult.suggestedAttributes) ? rawResult.suggestedAttributes : []
    } as DeepScoutOutput;
  }
);
