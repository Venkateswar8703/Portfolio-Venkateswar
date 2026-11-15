"use client";

import { useState, useEffect, useCallback, useRef } from "react";

export interface SpeechOption {
  id: string;
  label: string;
  text: string;
  actionUrl?: string;
}

export const GREETINGS = [
  "Hi there! I'm Venkateswar's AI companion. Move your cursor around, I'll keep an eye on you!",
  "Hey! Welcome to the portfolio. Venkateswar is an AI Engineer specializing in RAG and Agentic systems.",
  "Hello! Glad you stopped by. Feel free to explore the interactive neural pipelines below!",
  "Greetings! Looking for production-grade AI systems? You're in the right place.",
];

export const QUICK_TOPICS: SpeechOption[] = [
  {
    id: "about",
    label: "Who is Venkateswar?",
    text: "Venkateswar is an AI Engineer from NIT Warangal with a strong mathematics foundation. He builds production AI systems, LLM agents, and scalable backend pipelines.",
    actionUrl: "#about",
  },
  {
    id: "projects",
    label: "Show me AI Projects",
    text: "Check out his work in RAG systems, LangGraph multi-agent workflows, and multimodal architectures in the Projects section!",
    actionUrl: "#projects",
  },
  {
    id: "resume",
    label: "Download CV",
    text: "You can download his official résumé directly from the Hero section or from the link in my speech bubble.",
    actionUrl: "/resume.pdf",
  },
  {
    id: "contact",
    label: "Get in touch",
    text: "Interested in collaborating or discussing an AI engineering role? Send him a message via the Contact section below!",
    actionUrl: "#contact",
  },
];

export function useAvatarSpeech() {
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [currentText, setCurrentText] = useState<string>("");
  const [activeUrl, setActiveUrl] = useState<string | undefined>(undefined);
  const [hasInteracted, setHasInteracted] = useState<boolean>(false);
  
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const greetingIndexRef = useRef<number>(0);

  // Initialize mute preference from localStorage
  useEffect(() => {
    try {
      const storedMute = localStorage.getItem("avatar_muted");
      if (storedMute !== null) {
        setIsMuted(storedMute === "true");
      }
    } catch {
      // Ignore localStorage errors in restricted contexts
    }
  }, []);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("avatar_muted", String(next));
      } catch {}
      if (next && typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      return next;
    });
  }, []);

  const stop = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  const speak = useCallback(
    (text: string, actionUrl?: string) => {
      setHasInteracted(true);
      setCurrentText(text);
      setActiveUrl(actionUrl);

      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        // Fallback for environments without SpeechSynthesis: show text bubble and simulate speaking state
        setIsSpeaking(true);
        const duration = Math.min(8000, Math.max(2500, text.length * 55));
        setTimeout(() => setIsSpeaking(false), duration);
        return;
      }

      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utteranceRef.current = utterance;

      utterance.rate = 1.0;
      utterance.pitch = 1.05;

      // Select natural English voice if available
      const voices = window.speechSynthesis.getVoices();
      const naturalVoice =
        voices.find(
          (v) =>
            v.lang.startsWith("en") &&
            (v.name.includes("Natural") ||
              v.name.includes("Google") ||
              v.name.includes("Samantha") ||
              v.name.includes("Daniel"))
        ) || voices.find((v) => v.lang.startsWith("en")) || voices[0];

      if (naturalVoice) {
        utterance.voice = naturalVoice;
      }

      utterance.onstart = () => {
        setIsSpeaking(true);
      };

      utterance.onend = () => {
        setIsSpeaking(false);
      };

      utterance.onerror = () => {
        setIsSpeaking(false);
      };

      if (!isMuted) {
        window.speechSynthesis.speak(utterance);
      } else {
        // Muted mode: still animate mouth & show bubble for the estimated duration
        setIsSpeaking(true);
        const duration = Math.min(6000, Math.max(2500, text.length * 55));
        setTimeout(() => setIsSpeaking(false), duration);
      }
    },
    [isMuted]
  );

  const triggerNextGreeting = useCallback(() => {
    const greeting = GREETINGS[greetingIndexRef.current % GREETINGS.length];
    greetingIndexRef.current += 1;
    speak(greeting);
  }, [speak]);

  return {
    isSpeaking,
    isMuted,
    currentText,
    activeUrl,
    hasInteracted,
    speak,
    stop,
    toggleMute,
    triggerNextGreeting,
  };
}

