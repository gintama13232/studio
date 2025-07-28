"use client";

import { useState, useEffect, useRef, useCallback } from 'react';

export const useSpeech = () => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.warn('Speech Recognition not supported by this browser.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.lang = 'en-US';
    recognition.interimResults = false;

    recognition.onstart = () => {
      setIsListening(true);
      setTranscript(''); // Clear transcript on new listen
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error', event.error);
      setIsListening(false);
    };

    recognition.onresult = (event: any) => {
      const currentTranscript = event.results[event.results.length - 1][0].transcript;
      setTranscript(currentTranscript);
    };

    recognitionRef.current = recognition;
  }, []);

  const startListening = useCallback(() => {
    if (recognitionRef.current && !isListening) {
      try {
        setTranscript('');
        recognitionRef.current.start();
      } catch (error) {
        console.error("Could not start recognition:", error);
      }
    }
  }, [isListening]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current && isListening) {
      try {
        recognitionRef.current.stop();
      } catch (error) {
        console.error("Could not stop recognition:", error);
      }
    }
  }, [isListening]);

  const speak = useCallback((text: string) => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.rate = 1.0;
      utterance.pitch = 1.0; 

      const voices = window.speechSynthesis.getVoices();
      // Prioritize high-quality, natural-sounding female voices
      let selectedVoice = voices.find(voice => voice.name === 'Google US English' && voice.gender === 'female');
      if (!selectedVoice) {
         selectedVoice = voices.find(voice => voice.name === 'Microsoft Zira - English (United States)');
      }
       if (!selectedVoice) {
         selectedVoice = voices.find(voice => voice.lang === 'en-US' && voice.name.includes('Female'));
      }
       if (!selectedVoice) {
         selectedVoice = voices.find(voice => voice.lang === 'en-US' && voice.localService);
      }
       if (!selectedVoice) {
         selectedVoice = voices.find(voice => voice.lang === 'en-US');
      }


      utterance.voice = selectedVoice || null;
      
      window.speechSynthesis.cancel(); // Cancel any previous speech
      window.speechSynthesis.speak(utterance);
    }
  }, []);

  return { isListening, transcript, startListening, stopListening, speak };
};
