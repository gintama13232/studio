'use server';

/**
 * @fileOverview Provides a Genkit flow to debug code errors based on user input.
 *
 * - debugCode - An asynchronous function that takes code and an error description as input and returns potential solutions.
 * - DebugCodeInput - The input type for the debugCode function, including the code and error description.
 * - DebugCodeOutput - The output type for the debugCode function, providing potential solutions and explanations.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DebugCodeInputSchema = z.object({
  code: z.string().describe('The code to debug.'),
  errorDescription: z.string().describe('A description of the error.'),
});
export type DebugCodeInput = z.infer<typeof DebugCodeInputSchema>;

const DebugCodeOutputSchema = z.object({
  solutions: z.string().describe('Potential solutions to the error.'),
  explanation: z
    .string()
    .describe('An explanation of the debugging process.'),
});
export type DebugCodeOutput = z.infer<typeof DebugCodeOutputSchema>;

export async function debugCode(input: DebugCodeInput): Promise<DebugCodeOutput> {
  return debugCodeFlow(input);
}

const prompt = ai.definePrompt({
  name: 'debugCodePrompt',
  input: {schema: DebugCodeInputSchema},
  output: {schema: DebugCodeOutputSchema},
  prompt: `You are an AI debugging assistant. A developer has provided you with the following code and error description.  Your task is to provide potential solutions to the error and explain the debugging process.

Code:
{{code}}

Error Description:
{{errorDescription}}

Solutions:
Explanation:`,
});

const debugCodeFlow = ai.defineFlow(
  {
    name: 'debugCodeFlow',
    inputSchema: DebugCodeInputSchema,
    outputSchema: DebugCodeOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
