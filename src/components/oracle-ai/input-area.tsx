"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Send, Code, Bug, Mic, Loader2, BrainCircuit, Bot } from "lucide-react";
import { useForm } from "react-hook-form";
import * as z from "zod";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import type { OracleMode, Message, Mood } from "./main-interface";
import { RadioGroup, RadioGroupItem } from "../ui/radio-group";
import { Label } from "../ui/label";

const chatSchema = z.object({
  prompt: z.string().min(1, "Prompt cannot be empty."),
});

const codeSchema = z.object({
  prompt: z.string().min(1, "Prompt cannot be empty."),
  language: z.string().min(1, "Please select a language."),
});

const debugSchema = z.object({
  code: z.string().min(1, "Code cannot be empty."),
  error: z.string().min(1, "Error description cannot be empty."),
});

type InputAreaProps = {
  mode: OracleMode;
  setMode: (mode: OracleMode) => void;
  mood: Mood;
  setMood: (mood: Mood) => void;
  onSubmit: (data: any, mode: OracleMode) => Promise<void>;
  isLoading: boolean;
  isListening: boolean;
  startListening: () => void;
  stopListening: () => void;
  setUserInput: (input: string) => void;
};

export function InputArea({
  mode,
  setMode,
  mood,
  setMood,
  onSubmit,
  isLoading,
  isListening,
  startListening,
  stopListening,
}: InputAreaProps) {
  const chatForm = useForm<z.infer<typeof chatSchema>>({
    resolver: zodResolver(chatSchema),
    defaultValues: { prompt: "" },
  });

  const codeForm = useForm<z.infer<typeof codeSchema>>({
    resolver: zodResolver(codeSchema),
    defaultValues: { prompt: "", language: "javascript" },
  });

  const debugForm = useForm<z.infer<typeof debugSchema>>({
    resolver: zodResolver(debugSchema),
    defaultValues: { code: "", error: "" },
  });

  const handleFormSubmit = (data: any) => {
    onSubmit(data, mode);
    if (mode === 'chat') chatForm.reset();
    if (mode === 'code') codeForm.reset();
    if (mode === 'debug') debugForm.reset();
  };
  
  const handleListen = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  }

  const renderForm = () => {
    switch (mode) {
      case "code":
        return (
          <Form {...codeForm}>
            <form onSubmit={codeForm.handleSubmit(handleFormSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-3">
                  <FormField
                    control={codeForm.control}
                    name="prompt"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Code Prompt</FormLabel>
                        <FormControl>
                          <Textarea placeholder="e.g., a Python function to fetch weather data from an API" {...field} className="min-h-[100px]"/>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <div>
                  <FormField
                    control={codeForm.control}
                    name="language"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Language</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select language" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="python">Python</SelectItem>
                            <SelectItem value="javascript">JavaScript</SelectItem>
                            <SelectItem value="solidity">Solidity</SelectItem>
                            <SelectItem value="c++">C++</SelectItem>
                            <SelectItem value="typescript">TypeScript</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
              <Button type="submit" disabled={isLoading} className="w-full neon-button-accent">
                {isLoading ? <Loader2 className="animate-spin" /> : <Send />}
                Generate Code
              </Button>
            </form>
          </Form>
        );
      case "debug":
        return (
          <Form {...debugForm}>
            <form onSubmit={debugForm.handleSubmit(handleFormSubmit)} className="space-y-4">
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={debugForm.control}
                  name="code"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Code with Error</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Paste your code here" {...field} className="min-h-[150px] font-code" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={debugForm.control}
                  name="error"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Error Message / Description</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Paste error message or describe the issue" {...field} className="min-h-[150px] font-code" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <Button type="submit" disabled={isLoading} className="w-full neon-button-accent">
                {isLoading ? <Loader2 className="animate-spin" /> : <Bug />}
                Debug Code
              </Button>
            </form>
          </Form>
        );
      case "chat":
      default:
        return (
           <Form {...chatForm}>
            <form onSubmit={chatForm.handleSubmit(handleFormSubmit)} className="flex items-start gap-2">
              <FormField
                control={chatForm.control}
                name="prompt"
                render={({ field }) => (
                  <FormItem className="flex-grow">
                    <FormControl>
                      <Textarea
                        placeholder="NIVA se kuch bhi pucho..."
                        className="resize-none"
                        {...field}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            chatForm.handleSubmit(handleFormSubmit)();
                          }
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isLoading} size="icon" className="h-12 w-12 shrink-0 neon-button-accent">
                {isLoading ? <Loader2 className="animate-spin" /> : <Send className="w-6 h-6"/>}
              </Button>
            </form>
          </Form>
        );
    }
  };
  
  return (
    <div className="w-full p-4 space-y-4 bg-card/50 backdrop-blur-sm md:rounded-lg border border-primary/20">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <Tabs value={mode} onValueChange={(value) => setMode(value as OracleMode)} className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-background/50">
            <TabsTrigger value="chat"><BrainCircuit className="mr-2 h-4 w-4" />Chat</TabsTrigger>
            <TabsTrigger value="code"><Code className="mr-2 h-4 w-4" />Code</TabsTrigger>
            <TabsTrigger value="debug"><Bug className="mr-2 h-4 w-4" />Debug</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="flex items-center gap-2">
            <Button onClick={handleListen} variant="ghost" size="icon" className="shrink-0">
              {isListening ? (
                <Mic className="h-6 w-6 neon-icon-accent animate-pulse" />
              ) : (
                <Mic className="h-6 w-6 text-muted-foreground hover:neon-icon-accent" />
              )}
            </Button>
        </div>
      </div>
      
      {mode === 'chat' && (
        <div className="space-y-2">
            <Label>NIVA's Mood</Label>
            <RadioGroup value={mood} onValueChange={(value) => setMood(value as Mood)} className="flex items-center gap-4 text-sm">
                 <div className="flex items-center space-x-2">
                    <RadioGroupItem value="auto" id="auto" />
                    <Label htmlFor="auto">Auto</Label>
                 </div>
                 <div className="flex items-center space-x-2">
                    <RadioGroupItem value="helpful" id="helpful" />
                    <Label htmlFor="helpful">Helpful</Label>
                 </div>
                 <div className="flex items-center space-x-2">
                    <RadioGroupItem value="cheerful" id="cheerful" />
                    <Label htmlFor="cheerful">Cheerful</Label>
                 </div>
                 <div className="flex items-center space-x-2">
                    <RadioGroupItem value="witty" id="witty" />
                    <Label htmlFor="witty">Witty</Label>
                 </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="reversal" id="reversal" />
                    <Label htmlFor="reversal">Reversal</Label>
                 </div>
            </RadioGroup>
        </div>
      )}


      <div className="min-h-[160px]">{renderForm()}</div>
    </div>
  );
}
