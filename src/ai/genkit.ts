
import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';
import { groq } from 'genkitx-groq';

export const ai = genkit({
  plugins: [
    googleAI({ apiKey: process.env.GOOGLE_GENAI_API_KEY || 'AIzaSyAPg_9hFOQoZ-yB2fn3ctWq_f37yL7eW4A' }),
    groq({ apiKey: process.env.GROQ_API_KEY })
  ],
  model: 'groq/llama-3.3-70b-versatile',
});
