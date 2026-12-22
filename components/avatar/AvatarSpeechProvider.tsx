"use client";

import { createContext, useContext, type ReactNode } from "react";
import { useAvatarSpeech } from "@/lib/hooks/useAvatarSpeech";

const SpeechContext = createContext<ReturnType<typeof useAvatarSpeech> | null>(null);

export function AvatarSpeechProvider({ children }: { children: ReactNode }) {
  const speech = useAvatarSpeech();
  return <SpeechContext.Provider value={speech}>{children}</SpeechContext.Provider>;
}

export function useSharedAvatarSpeech() {
  const speech = useContext(SpeechContext);
  if (!speech) throw new Error("Avatar requires AvatarSpeechProvider");
  return speech;
}
