import OpenAI from 'openai';

// Initialize OpenAI client
export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Assistant and Vector Store configuration
export const ASSISTANT_ID = process.env.OPENAI_ASSISTANT_ID!;
export const VECTOR_STORE_ID = process.env.OPENAI_VECTOR_STORE_ID;

// Validate required environment variables
if (!process.env.OPENAI_API_KEY) {
  throw new Error('OPENAI_API_KEY is not set');
}

if (!process.env.OPENAI_ASSISTANT_ID) {
  throw new Error('OPENAI_ASSISTANT_ID is not set');
}
