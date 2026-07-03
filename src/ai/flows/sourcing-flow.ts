
'use server';

/**
 * @fileOverview Deep Scout AI Flow - Assistant OSINT avec deux modes : Empreinte et Dossier Bio.
 * Optimisé pour une extraction de données maximale.
 */

import { ai, groqClient } from '@/ai/genkit';
import { z } from 'genkit';

const DeepScoutInputSchema = z.object({
  query: z.string().describe('Le nom de la muse à rechercher.'),
  mode: z.enum(['footprint', 'dossier']).default('footprint').describe('Le mode de recherche.'),
});

const DeepScoutOutputSchema = z.object({
  findings: z.array(z.object({
    platform: z.string(),
    url: z.string().nullable(),
    confidence: z.number(),
    details: z.string(),
  })).optional(),
  dossier: z.object({
    fullName: z.string().optional(),
    nationalities: z.string().optional(),
    ethnicity: z.string().optional(),
    birthplace: z.string().optional(),
    birthday: z.string().optional(),
    eyeColor: z.string().optional(),
    height: z.string().optional(),
    weight: z.string().optional(),
    measurements: z.string().optional(),
    boobs: z.string().optional().describe('Fake/Natural'),
    religion: z.string().optional(),
    zodiac: z.string().optional(),
    hairColor: z.string().optional(),
    biography: z.string().optional(),
    linksSummary: z.string().optional().describe('Format: insta: instagram.com...'),
  }).optional(),
  summary: z.string(),
});

export type DeepScoutOutput = z.infer<typeof DeepScoutOutputSchema>;

async function searchWeb(query: string) {
  const apiKey = process.env.SERPER_API_KEY;
  if (!apiKey) return [];

  try {
    const response = await fetch('https://google.serper.dev/search', {
      method: 'POST',
      headers: { 'X-API-KEY': apiKey, 'Content-Type': 'application/json' },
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
    // Enrichissement de la requête en mode dossier pour obtenir des snippets biographiques
    const searchQuery = input.mode === 'dossier' 
      ? `${input.query} biography birthday measurements height ethnicity birthplace`
      : input.query;

    const searchResults = await searchWeb(searchQuery);
    const context = JSON.stringify(searchResults);

    let systemPrompt = '';
    if (input.mode === 'footprint') {
      systemPrompt = `Tu es un agent OSINT d'élite. Ton but est de trouver l'empreinte numérique exacte de la personne.
      Analyse les résultats Google fournis pour identifier les liens officiels (Instagram, TikTok, Simpcity, etc.).
      
      RETOURE UN JSON STRICT AVEC :
      - "findings": [{ "platform", "url", "confidence" (0-100), "details" }]
      - "summary": Résumé de la présence en ligne.
      
      CONTEXTE GOOGLE : ${context}`;
    } else {
      systemPrompt = `Tu es un archiviste et profileur d'élite. Ta mission est de constituer un dossier biographique EXHAUSTIF.
      
      INSTRUCTIONS CRITIQUES :
      1. Analyse CHAQUE mot des extraits de recherche fournis pour trouver : anniversaire, taille, poids, mensurations, origine.
      2. Si l'information n'est pas dans le texte mais que tu la connais avec certitude car la personne est célèbre, UTILISE tes connaissances pour remplir les vides.
      3. Ne mets pas "inconnue" par défaut. Si tu as un indice (ex: elle vit à Paris), déduis la nationalité probable ou laisse vide plutôt que de mettre "inconnue".
      4. Pour "boobs", cherche des mentions de chirurgie ou de naturel sur les forums/snippets.
      5. Sois ultra-précis sur les mensurations (ex: 34-24-35).
      
      RETOURE UN JSON STRICT AVEC :
      - "dossier": {
          "fullName", "nationalities", "ethnicity", "birthplace", "birthday", 
          "eyeColor", "height", "weight", "measurements", "boobs" (Fake ou Natural), 
          "religion", "zodiac", "hairColor", "biography", 
          "linksSummary"
        }
      - "summary": Note sur la fiabilité des données extraites.
      
      CONTEXTE GOOGLE : ${context}`;
    }

    const chatCompletion = await groqClient.chat.completions.create({
      messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: `Génère le rapport complet pour : ${input.query}` }],
      model: 'llama-3.3-70b-versatile',
      response_format: { type: 'json_object' },
    });

    const content = chatCompletion.choices[0].message.content;
    if (!content) throw new Error("Erreur de génération.");

    return JSON.parse(content) as DeepScoutOutput;
  }
);
