"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Download, LayoutGrid, Pause, Play } from "lucide-react";
import { animateSurface, forms } from "@/lib/sculpture";
import { PERSONAL_INFO } from "@/data/portfolioData";

export function HeroSection() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const motion = useRef({ index: 0, paused: false, x: 0, y: 0 });
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [fallback, setFallback] = useState(false);
  const drag = useRef<{ x: number; y: number; yaw: number; pitch: number } | null>(null);
  const redraw = () => canvas.current?.dispatchEvent(new Event("redraw"));

  useEffect(() => {
    const el = canvas.current!;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      motion.current.paused = preference.matches;
      setPaused(preference.matches);
      redraw();
    };
    sync();
    preference.addEventListener("change", sync);
    let cleanup: (() => void) | undefined;
    const recover = () => setFallback(true);
    el.addEventListener("webglcontextlost", recover);
    try {
      cleanup = animateSurface(el, motion.current, fallback);
    } catch {
      recover();
    }
    return () => {
      cleanup?.();
      preference.removeEventListener("change", sync);
      el.removeEventListener("webglcontextlost", recover);
    };
  }, [fallback]);

  function changeForm(step: number) {
    const next = (motion.current.index + forms.length + step) % forms.length;
    Object.assign(motion.current, { index: next, x: 0, y: 0 });
    setIndex(next);
    redraw();
  }

  return (
    <section id="hero" className="intro" aria-label="Introduction">
      <div className="shell intro-shell">
        <div className="intro-copy">
          <div className="availability mono">
            <span />
            Available for work
          </div>
          <h1>
            Venkateswar <br />
            <em>Reddy</em>
            <span>.</span>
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
        <div className="sculpture" title="Drag to rotate">
          <canvas
            key={String(fallback)}
            ref={canvas}
            role="img"
            aria-label={`Interactive particle sculpture of a ${forms[index].toLowerCase()}. Drag or use the arrow keys to rotate.`}
            tabIndex={0}
            onKeyDown={(e) => {
              if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) return;
              e.preventDefault();
              motion.current.x += e.key === "ArrowLeft" ? -0.23 : e.key === "ArrowRight" ? 0.23 : 0;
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
        <div className="hero-foot">
          <a href="#about" className="scroll-down mono">
            <span className="mouse" />
            Scroll to explore
          </a>
          <div className="form-controls">
            <span className="mono" aria-live="polite">
              <b>0{index + 1}</b>
              <i />
              {forms[index]}
            </span>
            <button className="round" aria-label="Previous sculpture" onClick={() => changeForm(-1)}>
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
            <button className="round" aria-label="Next sculpture" onClick={() => changeForm(1)}>
              <ChevronRight />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
