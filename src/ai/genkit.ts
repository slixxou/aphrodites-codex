
import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';
import OpenAI from 'openai';

/**
 * Initialisation de Genkit v1.x.
 * On utilise googleAI pour les fonctions de base.
 * Pour Groq, on utilise directement la librairie 'openai' pour éviter les erreurs de registre NPM.
 */
export const ai = genkit({
  plugins: [
    googleAI(),
  ],
});

// Client OpenAI configuré pour Groq
export const groqClient = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: 'https://api.groq.com/openai/v1',
});
