"use client";

import { useState, useEffect, useCallback, useRef } from "react";

export interface SpeechOption {
  id: string;
  label: string;
  text: string;
  actionUrl?: string;
}

export const GREETINGS = [
  "Hi there! I'm Venkateswar's AI companion. Move your cursor around, I'll track you in real-time!",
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

const MALE_VOICE_NAMES = [
  "google uk english male",
  "google us english male",
  "microsoft david",
  "microsoft guy",
  "microsoft ryan",
  "daniel",
  "alex",
  "oliver",
  "george",
  "richard",
  "james",
  "brian",
  "fred",
  "male",
];

const FEMALE_VOICE_NAMES = [
  "female",
  "samantha",
  "zira",
  "victoria",
  "karen",
  "moira",
  "fiona",
  "tessa",
  "jenny",
  "sonia",
  "aria",
  "stephanie",
  "cathy",
  "susan",
  "google uk english female",
  "google us english female",
];

function pickBestMaleVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  if (!voices || voices.length === 0) return null;

  const englishVoices = voices.filter((v) => v.lang.startsWith("en"));
  const pool = englishVoices.length > 0 ? englishVoices : voices;

  // 1. Search for known male voice keywords
  for (const nameKeyword of MALE_VOICE_NAMES) {
    const found = pool.find((v) => {
      const name = v.name.toLowerCase();
      const isFemale = FEMALE_VOICE_NAMES.some((f) => name.includes(f));
      return name.includes(nameKeyword) && !isFemale;
    });
    if (found) return found;
  }

  // 2. Fallback to any voice without female identifiers
  const nonFemale = pool.find((v) => {
    const name = v.name.toLowerCase();
    return !FEMALE_VOICE_NAMES.some((f) => name.includes(f));
  });

  return nonFemale || pool[0];
}

export function useAvatarSpeech() {
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [currentText, setCurrentText] = useState<string>("");
  const [activeUrl, setActiveUrl] = useState<string | undefined>(undefined);
  const timerRef = useRef<ReturnType<typeof setTimeout>>();

  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const greetingIndexRef = useRef<number>(0);
  const selectedVoiceRef = useRef<SpeechSynthesisVoice | null>(null);

  const cancelPlayback = useCallback(() => {
    clearTimeout(timerRef.current);
    if (utteranceRef.current) {
      utteranceRef.current = null;
      window.speechSynthesis.cancel();
    }
  }, []);

  useEffect(() => {
    try {
      setIsMuted(localStorage.getItem("avatar_muted") === "true");
    } catch {}

    const synth = window.speechSynthesis;
    const loadVoices = () => {
      selectedVoiceRef.current = pickBestMaleVoice(synth.getVoices());
    };
    if (synth) {
      loadVoices();
      synth.addEventListener("voiceschanged", loadVoices);
    }
    return () => {
      synth?.removeEventListener("voiceschanged", loadVoices);
      cancelPlayback();
    };
  }, [cancelPlayback]);

  const stop = useCallback(() => {
    cancelPlayback();
    setIsSpeaking(false);
  }, [cancelPlayback]);

  const toggleMute = useCallback(() => {
    const next = !isMuted;
    setIsMuted(next);
    if (next) stop();
    try {
      localStorage.setItem("avatar_muted", String(next));
    } catch {}
  }, [isMuted, stop]);

  const speak = useCallback(
    (text: string, actionUrl?: string) => {
      stop();
      setCurrentText(text);
      setActiveUrl(actionUrl);

      const synth = window.speechSynthesis;
      if (isMuted || !synth || !window.SpeechSynthesisUtterance) return;

      const utterance = new SpeechSynthesisUtterance(text);
      utteranceRef.current = utterance;
      utterance.pitch = 0.88;
      utterance.rate = 0.96;
      utterance.lang = "en-US";
      if (selectedVoiceRef.current) utterance.voice = selectedVoiceRef.current;

      // A canceled utterance can finish after its replacement has started.
      utterance.onstart = () => {
        if (utteranceRef.current === utterance) setIsSpeaking(true);
      };
      utterance.onend = utterance.onerror = () => {
        if (utteranceRef.current !== utterance) return;
        clearTimeout(timerRef.current);
        utteranceRef.current = null;
        setIsSpeaking(false);
      };

      // Some speech engines never emit an end event after playback is blocked.
      timerRef.current = setTimeout(stop, Math.max(15000, text.length * 150));
      try {
        synth.speak(utterance);
      } catch {
        stop();
      }
    },
    [isMuted, stop]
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
    speak,
    stop,
    toggleMute,
    triggerNextGreeting,
  };
}
