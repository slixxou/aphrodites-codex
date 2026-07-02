
import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';
import { groq } from 'genkitx-groq';

/**
 * Initialisation de Genkit v1.x avec les plugins Google AI et Groq.
 * Note: Les clés API sont récupérées depuis les variables d'environnement.
 */
export const ai = genkit({
  plugins: [
    googleAI(),
    groq()
  ],
});
