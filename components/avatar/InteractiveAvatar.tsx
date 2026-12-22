"use client";

import React, { useState, useEffect } from "react";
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
  X,
  ArrowRight,
  Minimize2,
  Maximize2,
  Bot,
} from "lucide-react";

// Dynamically import 3D Canvas without SSR to avoid hydration issues
const Avatar3D = dynamic(
  () => import("./Avatar3D").then((mod) => mod.Avatar3D),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex items-center justify-center bg-slate-950/80 rounded-full animate-pulse">
        <Bot className="w-8 h-8 text-sky-400 opacity-60" />
      </div>
    ),
  }
);

export function InteractiveAvatar() {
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

  const [isBubbleOpen, setIsBubbleOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [hasHoveredOnce, setHasHoveredOnce] = useState(false);
  const [isScrolledPastHero, setIsScrolledPastHero] = useState(false);

  useEffect(() => {
    const hero = document.getElementById("hero");
    if (!hero) return;
    const observer = new IntersectionObserver(([entry]) => {
      const pastHero = entry.boundingClientRect.bottom <= 0;
      setIsScrolledPastHero(pastHero);
      if (!pastHero) setIsBubbleOpen(false);
    });
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  const closeBubble = () => {
    setIsBubbleOpen(false);
    stop();
  };

  const handleAvatarClick = () => {
    setIsMinimized(false);
    setHasHoveredOnce(true);
    setIsBubbleOpen(true);
    if (!isBubbleOpen || !isSpeaking) triggerNextGreeting();
  };

  const handleTopicClick = (topic: SpeechOption) => {
    speak(topic.text, topic.actionUrl);
  };

  if (!isScrolledPastHero) {
    return null;
  }

  return (
    <div className="fixed bottom-5 right-5 z-40 pointer-events-none flex flex-col items-end select-none font-sans">
      {/* Speech Bubble / Dialogue Card */}
      <AnimatePresence>
        {isBubbleOpen && !isMinimized && (
          <motion.div
            initial={{ opacity: 0, y: 15, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.92 }}
            transition={{ type: "spring", stiffness: 350, damping: 25 }}
            className="pointer-events-auto mb-3 w-80 sm:w-96 max-w-[calc(100vw-2.5rem)] max-h-[calc(100dvh-16rem)] overflow-y-auto rounded-2xl bg-slate-900/90 border border-sky-500/30 p-4 shadow-2xl shadow-sky-950/50 backdrop-blur-xl text-slate-100"
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-slate-800/80">
              <div className="flex items-center gap-2">
                <span className="p-1 rounded-md bg-sky-500/10 text-sky-400">
                  <Sparkles className="w-3.5 h-3.5" />
                </span>
                <span className="text-xs font-semibold uppercase tracking-wider text-sky-300 font-mono">
                  AI Digital Twin
                </span>
                {isSpeaking && (
                  <span className="hidden sm:flex items-center gap-1 ml-1 px-1.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-mono">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                    TALKING
                  </span>
                )}
              </div>

              {/* Action Controls */}
              <div className="flex items-center gap-1.5 text-slate-400">
                <button
                  onClick={toggleMute}
                  title={isMuted ? "Unmute voice" : "Mute voice"}
                  className="p-1 rounded-lg hover:text-white hover:bg-slate-800 transition-colors"
                  aria-label={isMuted ? "Unmute voice" : "Mute voice"}
                >
                  {isMuted ? (
                    <VolumeX className="w-4 h-4 text-rose-400" />
                  ) : (
                    <Volume2 className="w-4 h-4 text-sky-400" />
                  )}
                </button>
                <button
                  onClick={closeBubble}
                  title="Close dialogue"
                  className="p-1 rounded-lg hover:text-white hover:bg-slate-800 transition-colors"
                  aria-label="Close dialogue"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Speech Content */}
            <div className="min-h-[50px] text-xs sm:text-sm text-slate-200 leading-relaxed font-normal">
              <p>
                {currentText ||
                  "Hover over me or click any topic below to learn more about Venkateswar's engineering expertise!"}
              </p>

              {activeUrl && (
                <div className="mt-3">
                  <a
                    href={activeUrl}
                    download={activeUrl === "/resume.pdf"}
                    onClick={closeBubble}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-sky-600 hover:bg-sky-500 transition-colors shadow-sm shadow-sky-500/20"
                  >
                    <span>{activeUrl === "/resume.pdf" ? "Download CV" : "Go to section"}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </div>

            {/* Quick Dialogue Topics */}
            <div className="mt-3 pt-3 border-t border-slate-800/80">
              <span className="text-[10px] font-mono uppercase text-slate-400 tracking-wider block mb-1.5">
                Ask me about:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_TOPICS.map((topic) => (
                  <button
                    key={topic.id}
                    onClick={() => handleTopicClick(topic)}
                    className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-slate-800/80 hover:bg-sky-950/70 hover:text-sky-300 hover:border-sky-500/40 border border-slate-700/60 transition-all text-slate-300"
                  >
                    {topic.label}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Avatar Bubble Container */}
      <motion.div
        layout
        className="relative group pointer-events-auto"
      >
        {/* Glow backdrop ring */}
        <div
          className={`absolute -inset-1 rounded-full blur-md transition-all duration-500 pointer-events-none ${
            isSpeaking
              ? "bg-gradient-to-r from-sky-400 via-indigo-500 to-purple-500 opacity-80 animate-pulse"
              : "bg-sky-500/20 group-hover:bg-sky-500/40 opacity-50"
          }`}
        />

        {/* Avatar Viewport Frame */}
        <motion.button
          type="button"
          aria-label="Open avatar dialogue"
          onPointerEnter={(event) => {
            if (event.pointerType === "mouse" && !isMinimized && !isBubbleOpen) {
              handleAvatarClick();
            }
          }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.96 }}
          onClick={handleAvatarClick}
          className={`relative block z-10 overflow-hidden rounded-full cursor-pointer border-2 transition-all duration-300 backdrop-blur-md shadow-2xl ${
            isSpeaking
              ? "border-sky-400 shadow-sky-500/40 bg-slate-900/90"
              : "border-sky-500/40 hover:border-sky-400 shadow-slate-950/80 bg-slate-950/90"
          } ${isMinimized ? "w-14 h-14" : "w-28 h-28 sm:w-32 sm:h-32"}`}
        >
          {isMinimized ? (
            <div className="w-full h-full flex items-center justify-center bg-slate-900 text-sky-400">
              <Bot className="w-6 h-6" />
            </div>
          ) : (
            <div className="w-full h-full">
              <Avatar3D isSpeaking={isSpeaking} />
            </div>
          )}

          {/* Audio Visualizer Wave Overlay when speaking */}
          {isSpeaking && !isMinimized && (
            <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-slate-950/80 border border-sky-500/40 pointer-events-none">
              <span className="w-1 h-2 bg-sky-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
              <span className="w-1 h-3.5 bg-sky-300 rounded-full animate-bounce [animation-delay:-0.15s]" />
              <span className="w-1 h-2 bg-sky-400 rounded-full animate-bounce" />
            </div>
          )}
        </motion.button>

        {/* Small Control Badges */}
        <div className="absolute -top-1 -right-1 z-20 flex items-center gap-1">
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleMute();
            }}
            title={isMuted ? "Audio muted" : "Audio active"}
            className="w-6 h-6 rounded-full bg-slate-900/90 border border-slate-700/80 text-slate-300 hover:text-white flex items-center justify-center shadow-md backdrop-blur-md transition-transform hover:scale-110"
            aria-label={isMuted ? "Audio muted" : "Audio active"}
          >
            {isMuted ? (
              <VolumeX className="w-3 h-3 text-rose-400" />
            ) : (
              <Volume2 className="w-3 h-3 text-sky-400" />
            )}
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              closeBubble();
              setIsMinimized(!isMinimized);
            }}
            title={isMinimized ? "Expand Avatar" : "Minimize"}
            className="w-6 h-6 rounded-full bg-slate-900/90 border border-slate-700/80 text-slate-300 hover:text-white flex items-center justify-center shadow-md backdrop-blur-md transition-transform hover:scale-110"
            aria-label={isMinimized ? "Expand Avatar" : "Minimize"}
          >
            {isMinimized ? (
              <Maximize2 className="w-3 h-3 text-sky-400" />
            ) : (
              <Minimize2 className="w-3 h-3 text-slate-400" />
            )}
          </button>
        </div>

        {/* "Hover Me" Tooltip on First Load */}
        {!hasHoveredOnce && !isMinimized && !isBubbleOpen && (
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{
              repeat: Infinity,
              repeatType: "reverse",
              duration: 1.2,
            }}
            className="hidden sm:block absolute right-full top-1/2 -translate-y-1/2 mr-3 px-3 py-1 rounded-lg bg-sky-950/90 border border-sky-500/40 text-[11px] font-mono text-sky-300 whitespace-nowrap shadow-lg shadow-sky-950/50 pointer-events-none"
          >
            👋 Hover to talk to me!
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}

