"use client";

import { User, Bot } from 'lucide-react';
import { useTypewriter } from '@/hooks/use-typewriter';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '../ui/collapsible';
import { Button } from '../ui/button';
import { Clipboard, Check } from 'lucide-react';
import { useState } from 'react';

export type Message = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
};

const CodeBlock = ({ code }: { code: string }) => {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative my-2 rounded-md bg-background/50 border border-primary/20 p-4 font-code text-sm">
      <Button
        variant="ghost"
        size="icon"
        className="absolute top-2 right-2 h-7 w-7"
        onClick={handleCopy}
      >
        {copied ? <Check className="h-4 w-4 text-accent" /> : <Clipboard className="h-4 w-4 text-muted-foreground" />}
      </Button>
      <pre>
        <code>{code}</code>
      </pre>
    </div>
  );
};

const parseContent = (content: string) => {
  const parts = content.split(/(```[\s\S]*?```)/g);
  return parts.map((part, index) => {
    const match = part.match(/```(\w*)\n([\s\S]*?)```/);
    if (match) {
      const language = match[1];
      const code = match[2];
      return (
        <Collapsible key={index}>
          <CollapsibleTrigger asChild>
             <Button variant="ghost" className="w-full justify-start my-1 text-primary hover:bg-primary/10">
                Show/Hide {language || 'Code'} Snippet
             </Button>
          </CollapsibleTrigger>
          <CollapsibleContent>
             <CodeBlock code={code} />
          </CollapsibleContent>
        </Collapsible>
      )
    }
    return <span key={index}>{part}</span>;
  });
};


export const MessageBlock = ({ message }: { message: Message }) => {
  const isAssistant = message.role === 'assistant';
  const displayText = useTypewriter(message.content, isAssistant && message.content !== '...');

  if (message.content === '...') {
     return (
        <div className="flex items-start gap-4">
            <Avatar className="border-2 border-primary/50">
              <AvatarFallback className="bg-transparent"><Bot className="h-6 w-6 neon-icon" /></AvatarFallback>
            </Avatar>
            <div className="flex items-center gap-2 pt-2">
                <span className="h-2 w-2 rounded-full bg-primary animate-pulse [animation-delay:-0.3s]"></span>
                <span className="h-2 w-2 rounded-full bg-primary animate-pulse [animation-delay:-0.15s]"></span>
                <span className="h-2 w-2 rounded-full bg-primary animate-pulse"></span>
            </div>
        </div>
     )
  }

  const contentParts = parseContent(isAssistant ? displayText : message.content);

  return (
    <div className={cn("flex items-start gap-4", isAssistant ? "" : "justify-end")}>
      {isAssistant && (
        <Avatar className="border-2 border-primary/50">
          <AvatarFallback className="bg-transparent"><Bot className="h-6 w-6 neon-icon" /></AvatarFallback>
        </Avatar>
      )}
      <div
        className={cn(
          "max-w-xl md:max-w-2xl lg:max-w-3xl rounded-lg px-4 py-3 text-base break-words",
          isAssistant
            ? "bg-secondary/50"
            : "bg-primary/20"
        )}
      >
        <div className="whitespace-pre-wrap">{contentParts}</div>
      </div>
      {!isAssistant && (
        <Avatar className="border-2 border-accent/50">
          <AvatarFallback className="bg-transparent"><User className="h-6 w-6 neon-icon-accent" /></AvatarFallback>
        </Avatar>
      )}
    </div>
  );
};
