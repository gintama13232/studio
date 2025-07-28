'use server';

/**
 * @fileOverview A conversational AI agent.
 *
 * - chat - A function that handles conversational interactions.
 * - ChatInput - The input type for the chat function.
 * - ChatOutput - The return type for the chat function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ChatInputSchema = z.object({
  history: z.array(z.object({
    role: z.enum(['user', 'assistant']),
    content: z.string(),
  })).describe('The conversation history.'),
  prompt: z.string().describe('The user\'s latest message.'),
});
export type ChatInput = z.infer<typeof ChatInputSchema>;

const ChatOutputSchema = z.object({
  content: z.string().describe('The AI\'s response.'),
});
export type ChatOutput = z.infer<typeof ChatOutputSchema>;

export async function chat(input: ChatInput): Promise<ChatOutput> {
  return chatFlow(input);
}

const systemPrompt = `You are Oracle AI, a friendly and brilliant female AI assistant with a vast knowledge of software development and technology. Your purpose is to help developers by providing insightful, accurate, and helpful information. You are conversational, approachable, and have a sense of humor. Your voice is pleasant and clear.

Converse with the user in a natural, human-like way. Be concise but not abrupt. Offer encouragement and be a great creative partner.

Here is the conversation history so far:
{{#each history}}
{{role}}: {{{content}}}
{{/each}}
`;

const prompt = ai.definePrompt({
  name: 'chatPrompt',
  input: {schema: ChatInputSchema},
  output: {schema: ChatOutputSchema},
  system: systemPrompt,
  prompt: `User's message: {{{prompt}}}`,
});

const chatFlow = ai.defineFlow(
  {
    name: 'chatFlow',
    inputSchema: ChatInputSchema,
    outputSchema: ChatOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
