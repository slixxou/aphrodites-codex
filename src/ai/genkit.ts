import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';

export const ai = genkit({
  plugins: [googleAI({apiKey: 'AIzaSyAPg_9hFOQoZ-yB2fn3ctWq_f37yL7eW4A'})],
  model: 'googleai/gemini-1.5-flash-8b',
});
