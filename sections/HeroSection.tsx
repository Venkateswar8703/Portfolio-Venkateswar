"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Download, LayoutGrid, Pause, Play } from "lucide-react";
import { animateSurface, forms } from "@/lib/sculpture";
import { OrbitScene } from "@/components/OrbitScene";
import { PERSONAL_INFO } from "@/data/portfolioData";

const scenes = ["Explorer", ...forms];

export function HeroSection() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const motion = useRef({ index: 0, paused: false, x: 0, y: 0 });
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [fallback, setFallback] = useState(false);
  const drag = useRef<{ x: number; y: number; yaw: number; pitch: number } | null>(null);
  const redraw = () => canvas.current?.dispatchEvent(new Event("redraw"));

  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      motion.current.paused = preference.matches;
      setPaused(preference.matches);
      redraw();
    };
    sync();
    preference.addEventListener("change", sync);
    return () => preference.removeEventListener("change", sync);
  }, []);

  const showingSculpture = index !== 0;
  useEffect(() => {
    if (!showingSculpture) return;
    let cleanup: (() => void) | undefined;
    const el = canvas.current!;
    const recover = () => setFallback(true);
    el.addEventListener("webglcontextlost", recover);
    try {
      cleanup = animateSurface(el, motion.current, fallback);
    } catch {
      recover();
    }
    return () => {
      cleanup?.();
      el.removeEventListener("webglcontextlost", recover);
    };
  }, [fallback, showingSculpture]);

  function changeForm(step: number) {
    const next = (index + scenes.length + step) % scenes.length;
    Object.assign(motion.current, { index: Math.max(0, next - 1), x: 0, y: 0 });
    setIndex(next);
    redraw();
  }

  return (
    <>
      <section
        id="hero"
        className={`intro ${paused ? "paused" : ""} ${showingSculpture ? "abstract" : ""}`}
        aria-label="Introduction"
      >
        <OrbitScene paused={paused} />
        <div className="shell intro-shell">
          <div className="intro-copy">
            <div className="availability mono">
              <span />
              Available for work
            </div>
            <h1 aria-label="Venkateswar Reddy">
              {["Venkateswar", "Reddy"].map((word, line) => (
                <span key={word} className="name-line" aria-hidden="true">
                  {word.split("").map((letter, i) => (
                    <span key={i} style={{ animationDelay: line * 0.19 + i * 0.038 + 0.06 + "s" }}>
                      {letter}
                    </span>
                  ))}
                </span>
              ))}
            </h1>
            <p>
              <strong>AI Engineer</strong> building intelligent agents, retrieval systems, and multimodal
              applications.
            </p>
            <div className="actions">
              <a className="action light" href="#projects">
                <LayoutGrid size={17} />
                View projects
              </a>
              <a
                className="action line"
                download="Bapuram_Venkateswar_Reddy_Resume.pdf"
                href={PERSONAL_INFO.resumePath}
              >
                <Download size={17} />
                Résumé
              </a>
            </div>
          </div>
          <div className="scene-space">
            {showingSculpture && (
              <div className="sculpture" title="Drag to rotate">
                <canvas
                  key={String(fallback)}
                  ref={canvas}
                  role="img"
                  aria-label={`Interactive particle sculpture of a ${scenes[index].toLowerCase()}. Drag or use the arrow keys to rotate.`}
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) return;
                    e.preventDefault();
                    motion.current.x +=
                      e.key === "ArrowLeft" ? -0.23 : e.key === "ArrowRight" ? 0.23 : 0;
                    motion.current.y += e.key === "ArrowDown" ? -0.23 : e.key === "ArrowUp" ? 0.23 : 0;
                    redraw();
                  }}
                  onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    drag.current = {
                      x: e.clientX,
                      y: e.clientY,
                      yaw: motion.current.x,
                      pitch: motion.current.y,
                    };
                  }}
                  onLostPointerCapture={() => {
                    drag.current = null;
                  }}
                  onPointerMove={(e) => {
                    const start = drag.current;
                    if (!start) return;
                    motion.current.x = start.yaw - (e.clientX - start.x) * 0.009;
                    motion.current.y = start.pitch + (e.clientY - start.y) * 0.009;
                    redraw();
                  }}
                />
              </div>
            )}
          </div>
          <div className="hero-foot">
            <a href="#about" className="scroll-down mono">
              <span className="mouse" />
              Scroll to explore
            </a>
            <div className="form-controls">
              <span className="mono" aria-live="polite" aria-atomic="true">
                <b>0{index + 1}</b>
                <i />
                <span key={index} className="scene-name">
                  {scenes[index]}
                </span>
              </span>
              <button className="round" aria-label="Previous scene" onClick={() => changeForm(-1)}>
                <ChevronLeft />
              </button>
              <button
                className="round"
                aria-label={paused ? "Play animation" : "Pause animation"}
                onClick={() => {
                  motion.current.paused = !paused;
                  setPaused(!paused);
                  redraw();
                }}
              >
                {paused ? <Play /> : <Pause />}
              </button>
              <button className="round" aria-label="Next scene" onClick={() => changeForm(1)}>
                <ChevronRight />
              </button>
            </div>
          </div>
        </div>
      </section>
      <div className="tech-ribbon" aria-hidden="true">
        {[0, 1, 2].map((track) => (
          <div key={track}>
            {PERSONAL_INFO.heroTechTags.map((tag) => (
              <span key={tag}>
                <svg viewBox="-14 -14 28 28" fill="none" stroke="currentColor">
                  <path strokeWidth="3.5" d="M-13 0H13M0 -13V13M-9.2 -9.2L9.2 9.2M-9.2 9.2L9.2 -9.2" />
                </svg>
                {tag}
              </span>
            ))}
          </div>
        ))}
      </div>
    </>
  );
}
