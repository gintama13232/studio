"use client";

import { useState, useEffect } from "react";
import { Header } from "./header";
import { ConversationView } from "./conversation-view";
import { InputArea } from "./input-area";
import { useSpeech } from "@/hooks/use-speech";
import { generateCodeFromPrompt } from "@/ai/flows/generate-code-from-prompt";
import { debugCode } from "@/ai/flows/debug-code-errors";
import { chat } from "@/ai/flows/chat";

export type OracleMode = "chat" | "code" | "debug";
export type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

const initialMessage: Message = {
    id: 'init',
    role: 'assistant',
    content: "Welcome! I'm Oracle AI, your advanced, voice-enabled coding partner. How can I help you today? You can switch modes below or use voice commands like 'switch to code mode'."
};

export function MainInterface() {
  const [mode, setMode] = useState<OracleMode>("chat");
  const [messages, setMessages] = useState<Message[]>([initialMessage]);
  const [isLoading, setIsLoading] = useState(false);
  const [userInput, setUserInput] = useState("");

  const {
    isListening,
    transcript,
    startListening,
    stopListening,
    speak,
  } = useSpeech();

  useEffect(() => {
    if (transcript) {
        if (transcript.toLowerCase().includes("switch to chat")) {
            setMode("chat");
            handleNewMessage("Switched to Chat Mode.", "assistant");
        } else if (transcript.toLowerCase().includes("switch to code")) {
            setMode("code");
            handleNewMessage("Switched to Code Mode.", "assistant");
        } else if (transcript.toLowerCase().includes("switch to debug")) {
            setMode("debug");
            handleNewMessage("Switched to Debug Mode.", "assistant");
        } else if (transcript.toLowerCase().includes("clear chat")) {
            setMessages([initialMessage]);
        } else {
             // Submit transcript as a prompt in chat mode
             handleSubmit({ prompt: transcript }, 'chat');
        }
    }
  }, [transcript]);

   useEffect(() => {
    const lastMessage = messages[messages.length - 1];
    if (lastMessage?.role === 'assistant' && lastMessage.id !== 'init' && lastMessage.id !== 'loading') {
      // Replace code blocks with a placeholder for smoother speech
      const textToSpeak = lastMessage.content.replace(/```[\s\S]*?```/g, "I've generated a code block for you.");
      speak(textToSpeak);
    }
   }, [messages, speak]);


  const handleNewMessage = (content: string, role: "user" | "assistant") => {
    const newMessage = { id: Date.now().toString(), role, content };
    setMessages((prev) => [...prev, newMessage]);
    return newMessage;
  };

  const handleSubmit = async (data: any, submissionMode: OracleMode) => {
    setIsLoading(true);
    let userMessageContent = "";
    let aiPromise;
    
    // Create history from messages, excluding the initial welcome message.
    const history = messages.filter(m => m.id !== 'init').map(({ role, content }) => ({ role, content }));

    if (submissionMode === "chat") {
      userMessageContent = data.prompt;
      handleNewMessage(userMessageContent, "user");
      aiPromise = chat({ prompt: data.prompt, history });
    } else if (submissionMode === "code") {
      userMessageContent = `Generate ${data.language} code for: ${data.prompt}`;
      handleNewMessage(userMessageContent, "user");
      aiPromise = generateCodeFromPrompt({ prompt: data.prompt, language: data.language })
        .then(res => ({ content: `Of course! Here is the ${data.language} code you requested:\n\`\`\`${data.language}\n${res.code}\n\`\`\`` }));
    } else if (submissionMode === "debug") {
      userMessageContent = `Debug this code:\n\`\`\`\n${data.code}\n\`\`\`\nError: ${data.error}`;
      handleNewMessage(userMessageContent, "user");
      aiPromise = debugCode({ code: data.code, errorDescription: data.error })
        .then(res => ({ content: `I've analyzed your code. Here are my findings:\n\n**Solutions:**\n${res.solutions}\n\n**Explanation:**\n${res.explanation}` }));
    }

    try {
        if (aiPromise) {
            const aiResponse = await aiPromise;
            handleNewMessage(aiResponse.content, "assistant");
        }
    } catch (error) {
        console.error("AI Error:", error);
        handleNewMessage("Sorry, I've encountered an error. Could you please try that again?", "assistant");
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col w-full max-w-5xl h-full md:h-[90vh] md:max-h-[1000px] holographic-border bg-black/30 backdrop-blur-md md:rounded-xl shadow-2xl shadow-primary/10">
      <Header />
      <ConversationView messages={messages} isLoading={isLoading} />
      <div className="p-2 sm:p-4">
        <InputArea
          mode={mode}
          setMode={setMode}
          onSubmit={handleSubmit}
          isLoading={isLoading}
          isListening={isListening}
          startListening={startListening}
          stopListening={stopListening}
          setUserInput={setUserInput}
        />
      </div>
    </div>
  );
}
