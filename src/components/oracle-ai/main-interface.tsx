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
export type Mood = "auto" | "cheerful" | "witty" | "helpful" | "reversal";
export type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

const initialMessage: Message = {
    id: 'init',
    role: 'assistant',
    content: "Namaste! Main NIVA hoon, aapki apni AI sahayak. Main aapke liye kya kar sakti hoon?"
};

export function MainInterface() {
  const [mode, setMode] = useState<OracleMode>("chat");
  const [mood, setMood] = useState<Mood>("auto");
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
            handleNewMessage("Chat mode pe switch kar diya hai.", "assistant");
        } else if (transcript.toLowerCase().includes("switch to code")) {
            setMode("code");
            handleNewMessage("Code mode pe switch kar diya hai.", "assistant");
        } else if (transcript.toLowerCase().includes("switch to debug")) {
            setMode("debug");
            handleNewMessage("Debug mode pe switch kar diya hai.", "assistant");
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
      const textToSpeak = lastMessage.content.replace(/```[\s\S]*?```/g, "Maine aapke liye ek code block generate kiya hai.");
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
      aiPromise = chat({ prompt: data.prompt, history, mood });
    } else if (submissionMode === "code") {
      userMessageContent = `Generate ${data.language} code for: ${data.prompt}`;
      handleNewMessage(userMessageContent, "user");
      aiPromise = generateCodeFromPrompt({ prompt: data.prompt, language: data.language })
        .then(res => ({ content: `Zaroor! Aapke request ke anusaar, yeh raha ${data.language} code:\n\`\`\`${data.language}\n${res.code}\n\`\`\`` }));
    } else if (submissionMode === "debug") {
      userMessageContent = `Debug this code:\n\`\`\`\n${data.code}\n\`\`\`\nError: ${data.error}`;
      handleNewMessage(userMessageContent, "user");
      aiPromise = debugCode({ code: data.code, errorDescription: data.error })
        .then(res => ({ content: `Maine aapke code ko analyze kar liya hai. Yeh रहे mere sujhav:\n\n**Solutions:**\n${res.solutions}\n\n**Explanation:**\n${res.explanation}` }));
    }

    try {
        if (aiPromise) {
            const aiResponse = await aiPromise;
            handleNewMessage(aiResponse.content, "assistant");
        }
    } catch (error) {
        console.error("AI Error:", error);
        handleNewMessage("Maaf kijiye, ek samasya aa gayi hai. Kripya thodi der baad koshish karein.", "assistant");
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
          mood={mood}
          setMood={setMood}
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
