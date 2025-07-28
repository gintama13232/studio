import { config } from 'dotenv';
config();

import '@/ai/flows/generate-code-from-prompt.ts';
import '@/ai/flows/debug-code-errors.ts';
import '@/ai/flows/chat.ts';
