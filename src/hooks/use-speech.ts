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
    recognition.lang = 'en-IN'; // Set to Indian English for better recognition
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
        utterance.lang = 'hi-IN'; // Set to Hindi
        utterance.rate = 0.9;
        utterance.pitch = 1.2; 

        // Wait for voices to be loaded
        const loadVoices = () => {
            const voices = window.speechSynthesis.getVoices();
            if (voices.length === 0) {
                window.speechSynthesis.onvoiceschanged = loadVoices;
                return;
            }

            // Prioritize high-quality, natural-sounding female Indian voices
            let selectedVoice = voices.find(voice => voice.name === 'Google हिन्दी' && voice.lang === 'hi-IN');
            if (!selectedVoice) {
                selectedVoice = voices.find(voice => voice.name === 'Microsoft Swara - Hindi (India)');
            }
            if (!selectedVoice) {
                selectedVoice = voices.find(voice => voice.lang === 'hi-IN' && voice.name.includes('Female'));
            }
            if (!selectedVoice) {
                selectedVoice = voices.find(voice => voice.lang === 'hi-IN');
            }
            
            utterance.voice = selectedVoice || null;
            
            window.speechSynthesis.cancel(); // Cancel any previous speech
            window.speechSynthesis.speak(utterance);
        };

        loadVoices();
    }
}, []);

  return { isListening, transcript, startListening, stopListening, speak };
};
