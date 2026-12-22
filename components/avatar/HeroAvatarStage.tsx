"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import { motion, AnimatePresence } from "framer-motion";
import { useSharedAvatarSpeech } from "./AvatarSpeechProvider";
import {
  QUICK_TOPICS,
  SpeechOption,
} from "@/lib/hooks/useAvatarSpeech";
import {
  Volume2,
  VolumeX,
  Sparkles,
  ArrowRight,
  MousePointer,
} from "lucide-react";

// Dynamic import with ssr: false for Three.js Canvas
const Avatar3D = dynamic(
  () => import("./Avatar3D").then((mod) => mod.Avatar3D),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex flex-col items-center justify-center gap-3">
        <span className="w-8 h-8 border-2 border-sky-400 border-t-transparent rounded-full animate-spin" />
        <span className="text-xs font-mono text-sky-400">Loading 3D Engine...</span>
      </div>
    ),
  }
);

export function HeroAvatarStage() {
  const {
    isSpeaking,
    isMuted,
    currentText,
    activeUrl,
    speak,
    stop,
    toggleMute,
    triggerNextGreeting,
  } = useSharedAvatarSpeech();

  const [showReply, setShowReply] = useState(false);

  const handleAvatarClick = () => {
    setShowReply(true);
    triggerNextGreeting();
  };

  const handleTopicClick = (topic: SpeechOption) => {
    setShowReply(true);
    speak(topic.text, topic.actionUrl);
  };

  return (
    <div className="w-full">
      <div
        className="relative w-full h-[530px] sm:h-[570px] rounded-3xl bg-gradient-to-b from-slate-900/90 via-slate-950/90 to-[#070a12] border border-sky-500/30 overflow-hidden shadow-2xl shadow-sky-950/40 backdrop-blur-xl flex flex-col"
        onPointerLeave={(event) => {
          if (event.pointerType === "mouse" && !activeUrl) setShowReply(false);
        }}
      >
        {/* Top Header Bar */}
        <div className="relative z-20 flex items-center justify-between gap-2 px-3 pt-3 shrink-0">
          <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-slate-900/80 border border-sky-500/30 backdrop-blur-md shadow-sm">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
            </span>
            <span className="text-[11px] font-mono font-semibold text-sky-300 tracking-wider uppercase">
              {isSpeaking ? "Speaking aloud..." : "AI Digital Twin"}
            </span>
          </div>

          {/* Sound Toggle */}
          <button
            onClick={toggleMute}
            title={isMuted ? "Unmute Voice" : "Mute Voice"}
            className="flex shrink-0 whitespace-nowrap items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900/80 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white transition-all text-xs font-mono shadow-md"
          >
            {isMuted ? (
              <>
                <VolumeX className="w-3.5 h-3.5 text-rose-400" />
                <span className="text-[11px] text-rose-400 font-medium">Muted</span>
              </>
            ) : (
              <>
                <Volume2 className="w-3.5 h-3.5 text-sky-400" />
                <span className="text-[11px] text-sky-300 font-medium">Voice ON</span>
              </>
            )}
          </button>
        </div>

        {/* Glowing Holographic Ring Base under Avatar */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-72 h-16 rounded-[100%] bg-sky-500/20 blur-xl pointer-events-none" />
        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 w-48 h-8 rounded-[100%] border border-sky-400/40 pointer-events-none opacity-60 animate-pulse" />

        <div className="flex-1 min-h-0 relative z-10">
          <button
            type="button"
            aria-label="Play avatar greeting"
            className="block w-full h-full"
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse" && !isSpeaking && !showReply) {
                handleAvatarClick();
              }
            }}
            onClick={() => {
              if (!isSpeaking || activeUrl) handleAvatarClick();
            }}
          >
            <Avatar3D isSpeaking={isSpeaking} />
          </button>

          {/* Floating Dialogue Speech Balloon - Placed below the face to prevent obstruction */}
          <AnimatePresence>
            {(showReply || isSpeaking) && currentText && (
              <motion.div
                initial={{ opacity: 0, y: 15, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.94 }}
                transition={{ duration: 0.25 }}
                className="absolute bottom-2 left-3 right-3 max-h-full overflow-y-auto text-left z-20 p-3.5 rounded-2xl bg-slate-900/95 border border-sky-400/40 shadow-2xl shadow-sky-950/80 backdrop-blur-xl text-slate-100"
              >
                <div className="flex items-start gap-2.5">
                  <span className="p-1.5 rounded-lg bg-sky-500/10 text-sky-400 shrink-0 mt-0.5">
                    <Sparkles className="w-4 h-4" />
                  </span>
                  <div className="flex-1">
                    <p aria-live="polite" className="text-xs sm:text-sm text-slate-200 leading-relaxed font-normal">
                      {currentText}
                    </p>

                    {activeUrl && (
                      <div className="mt-2.5">
                        <a
                          href={activeUrl}
                          download={activeUrl === "/resume.pdf"}
                          onClick={() => {
                            setShowReply(false);
                            stop();
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold text-white bg-sky-600 hover:bg-sky-500 transition-colors shadow-sm"
                        >
                          <span>{activeUrl === "/resume.pdf" ? "Download CV" : "Go to section"}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Bottom Interactive Quick Topics */}
        <div className="relative z-20 shrink-0 p-3 sm:p-4 bg-slate-950/90 border-t border-slate-800/80 backdrop-blur-md">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <MousePointer className="w-3 h-3 text-sky-400" />
              Choose a topic or tap the avatar
            </span>
            {isSpeaking && (
              <div className="flex items-center gap-0.5">
                <span className="w-1 h-2.5 bg-sky-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
                <span className="w-1 h-4 bg-sky-300 rounded-full animate-bounce [animation-delay:-0.15s]" />
                <span className="w-1 h-2 bg-sky-400 rounded-full animate-bounce" />
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {QUICK_TOPICS.map((topic) => (
              <button
                key={topic.id}
                onClick={() => handleTopicClick(topic)}
                className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-sky-950/70 hover:text-sky-300 hover:border-sky-500/40 border border-slate-800 text-slate-300 transition-all shadow-sm"
              >
                {topic.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
