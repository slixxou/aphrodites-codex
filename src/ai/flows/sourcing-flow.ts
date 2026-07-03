
'use server';

/**
 * @fileOverview Deep Scout AI Flow - Assistant OSINT avec deux modes : Empreinte et Dossier Bio.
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
    const searchResults = await searchWeb(input.query);
    const context = JSON.stringify(searchResults);

    let systemPrompt = '';
    if (input.mode === 'footprint') {
      systemPrompt = `Tu es un agent OSINT. Analyse ces résultats Google pour trouver les liens officiels (Instagram, Simpcity, etc.).
      RETOURE UN JSON AVEC :
      - "findings": [{ "platform", "url", "confidence" (0-100), "details" }]
      - "summary": Résumé global.
      CONTEXTE : ${context}`;
    } else {
      systemPrompt = `Tu es un archiviste expert. Analyse ces résultats Google pour créer un dossier biographique complet.
      RETOURE UN JSON AVEC :
      - "dossier": {
          "fullName", "nationalities", "ethnicity", "birthplace", "birthday", 
          "eyeColor", "height", "weight", "measurements", "boobs" (Indique Fake ou Natural si possible), 
          "religion", "zodiac", "hairColor", "biography", 
          "linksSummary" (Format: plateforme: url, plateforme: url...)
        }
      - "summary": Résumé global de la fiabilité des infos.
      CONTEXTE : ${context}`;
    }

    const chatCompletion = await groqClient.chat.completions.create({
      messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: `Scanne ${input.query}` }],
      model: 'llama-3.3-70b-versatile',
      response_format: { type: 'json_object' },
    });

    const content = chatCompletion.choices[0].message.content;
    if (!content) throw new Error("Erreur de génération.");

    return JSON.parse(content) as DeepScoutOutput;
  }
);
