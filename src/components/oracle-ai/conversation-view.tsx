"use client";

import { useEffect, useRef } from 'react';
import { ScrollArea } from "@/components/ui/scroll-area";
import type { Message } from "./main-interface";
import { MessageBlock } from './message-block';

type ConversationViewProps = {
  messages: Message[];
  isLoading: boolean;
};

export function ConversationView({ messages, isLoading }: ConversationViewProps) {
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({
        top: scrollAreaRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages, isLoading]);

  return (
    <ScrollArea className="flex-grow w-full h-[50vh] rounded-lg my-4 pr-4">
      <div ref={scrollAreaRef} className="flex flex-col gap-6 p-4">
        {messages.map((message) => (
          <MessageBlock key={message.id} message={message} />
        ))}
        {isLoading && messages[messages.length - 1]?.role === 'user' && (
           <MessageBlock message={{id: 'loading', role: 'assistant', content: '...'}} />
        )}
      </div>
    </ScrollArea>
  );
}
