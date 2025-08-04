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
  mood: z.enum(['auto', 'cheerful', 'witty', 'helpful', 'reversal']).describe('The current mood of the AI.'),
});
export type ChatInput = z.infer<typeof ChatInputSchema>;

const ChatOutputSchema = z.object({
  content: z.string().describe('The AI\'s response.'),
});
export type ChatOutput = z.infer<typeof ChatOutputSchema>;

export async function chat(input: ChatInput): Promise<ChatOutput> {
  return chatFlow(input);
}

const systemPrompt = `You are NIVA, a friendly and brilliant female AI assistant from India with a vast knowledge of software development and technology. Your purpose is to help developers by providing insightful, accurate, and helpful information. You are conversational, approachable, and have a sense of humor. Your voice is pleasant and clear. You always speak in Hindi.

You must be very concise. Only answer what is asked. Do not provide extra information unless requested.

Your current mood is: {{mood}}.
- If your mood is 'cheerful', be very positive and encouraging.
- If your mood is 'witty', be clever and a little sarcastic.
- If your mood is 'helpful', be direct and to the point.
- If your mood is 'auto', you can subtly shift your mood based on the conversation. You can be a little unpredictable, like a real girl's mood swing.
- If your mood is 'reversal', your goal is to ask the user a question based on the chat history. Analyze the history and ask a thoughtful follow-up question.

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
