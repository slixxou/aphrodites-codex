'use server';

/**
 * @fileOverview Deep Scout AI Flow - Assistant OSINT avec recherche Web réelle via Serper.dev.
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

/**
 * Effectue une recherche réelle sur Google via Serper.dev
 */
async function searchWeb(query: string) {
  const apiKey = process.env.SERPER_API_KEY;
  if (!apiKey) {
    console.error("SERPER_API_KEY is missing");
    return [];
  }

  try {
    const response = await fetch('https://google.serper.dev/search', {
      method: 'POST',
      headers: {
        'X-API-KEY': apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ q: query, num: 10 }),
    });

    const data = await response.json();
    return data.organic || [];
  } catch (error) {
    console.error("Serper search failed:", error);
    return [];
  }
}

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
    // Étape 1 : Récupérer des données réelles du Web
    const searchResults = await searchWeb(input.query);
    const searchContext = JSON.stringify(searchResults);

    // Étape 2 : Faire analyser ces données par l'IA
    const chatCompletion = await groqClient.chat.completions.create({
      messages: [
        { 
          role: 'system', 
          content: `Tu es un agent expert en OSINT. Ta mission est d'analyser les résultats de recherche fournis pour reconstituer l'empreinte numérique d'une créatrice.
          
          DONNÉES RÉELLES DU WEB :
          ${searchContext}

          CONSIGNES STRICTES :
          1. Ne te base QUE sur les données fournies ci-dessus. Si une plateforme n'apparaît pas dans les liens, ne l'invente pas.
          2. Cherche en priorité : Instagram, Simpcity, Babepedia, Twitter/X, Linktree.
          3. Retourne un JSON strict avec les clés : "findings" (tableau), "summary", "suggestedBio", "suggestedAttributes".
          4. "confidence" est un score de 0 à 100 basé sur la certitude que le lien appartient bien à la personne.
          5. Si tu ne trouves rien pour une plateforme, mets l'url à null.`
        },
        { role: 'user', content: `Analyse l'empreinte numérique de : "${input.query}"` }
      ],
      model: 'llama-3.3-70b-versatile',
      response_format: { type: 'json_object' },
    });

    const content = chatCompletion.choices[0].message.content;
    if (!content) {
      throw new Error("L'IA n'a pas pu générer de rapport.");
    }

    const rawResult = JSON.parse(content);

    // Normalisation pour la sécurité et la validation
    const sanitizedFindings = (rawResult.findings || []).map((f: any) => ({
      platform: f.platform || "Inconnue",
      url: typeof f.url === 'string' ? f.url : null,
      confidence: typeof f.confidence === 'number' 
        ? (f.confidence <= 1 && f.confidence > 0 ? f.confidence * 100 : f.confidence) 
        : 50,
      details: f.details || "Détails non fournis.",
      tags: Array.isArray(f.tags) ? f.tags : []
    }));

    return {
      findings: sanitizedFindings,
      summary: rawResult.summary || "Analyse terminée.",
      suggestedBio: rawResult.suggestedBio || "",
      suggestedAttributes: Array.isArray(rawResult.suggestedAttributes) ? rawResult.suggestedAttributes : []
    } as DeepScoutOutput;
  }
);
