"use client";

import { MotionHeading } from "@/components/MotionHeading";
import { useState } from "react";
import dynamic from "next/dynamic";
import { AudioLines, Braces, Files, ScanLine, ShieldCheck, Split, Volume2, VolumeX } from "lucide-react";
import { Modal } from "@/components/Modal";
import { useAvatarSpeech, QUICK_TOPICS } from "@/lib/hooks/useAvatarSpeech";

const Avatar = dynamic(() => import("@/components/avatar/Avatar3D").then((m) => m.Avatar3D), {
  ssr: false,
  loading: () => <div className="loading-avatar mono">Loading avatar…</div>,
});

const stages = [
  {
    name: "Classify",
    icon: Files,
    detail: "Identify the type of document in each uploaded claim so the right extraction rules run.",
    result: "PDF → document type",
  },
  {
    name: "Extract",
    icon: ScanLine,
    detail: "Read the text with OCR and pull out fields such as claim numbers, dates, and amounts.",
    result: "Page images → text fields",
  },
  {
    name: "Validate",
    icon: ShieldCheck,
    detail:
      "Check the extracted values against a Pydantic schema and flag uncertain or incomplete fields.",
    result: "Fields → validation results",
  },
  {
    name: "Route",
    icon: Split,
    detail: "Use LangGraph to carry state across steps. Send uncertain cases to a person for review.",
    result: "Confidence → review or continue",
  },
  {
    name: "Respond",
    icon: Braces,
    detail:
      "Return the structured claim and its review status through a FastAPI endpoint for downstream systems.",
    result: "Validated claim → JSON response",
  },
];

function Guide({ close }: { close: () => void }) {
  const { isSpeaking, isMuted, toggleMute, speak, currentText, activeUrl, triggerNextGreeting } =
    useAvatarSpeech();
  return (
    <Modal label="Portfolio guide" close={close}>
      <div className="guide">
        <div className="guide-top">
          <span className="mono">Portfolio guide</span>
          <button
            className="round"
            onClick={toggleMute}
            aria-label={isMuted ? "Unmute guide" : "Mute guide"}
          >
            {isMuted ? <VolumeX /> : <Volume2 />}
          </button>
        </div>
        <button className="guide-face" aria-label="Play greeting" onClick={triggerNextGreeting}>
          <Avatar isSpeaking={isSpeaking} />
        </button>
        <p aria-live="polite">
          {currentText ||
            "I’m Venkateswar’s virtual guide. Choose a topic to hear a short introduction, or mute the audio to read along."}
        </p>
        {activeUrl && (
          <a
            className="accent-link"
            href={activeUrl}
            download={activeUrl === "/resume.pdf"}
            onClick={close}
          >
            {activeUrl === "/resume.pdf" ? "Download résumé" : "Visit section"}
          </a>
        )}
        <div className="guide-choices">
          {QUICK_TOPICS.map((option) => (
            <button key={option.id} onClick={() => speak(option.text, option.actionUrl)}>
              {option.label}
            </button>
          ))}
        </div>
      </div>
    </Modal>
  );
}

export function AboutSection() {
  const [guide, setGuide] = useState(false);
  const [index, setIndex] = useState(0);
  return (
    <section id="about" className="shell section">
      <div className="split" data-reveal>
        <div>
          <div className="kicker mono">01 / About me</div>
          <MotionHeading text={"From maths\nto"} accent="machines." />
        </div>
        <div className="bio">
          <p>
            I’m Bapuram Venkateswar Reddy, an AI engineer in India. I studied mathematics at NIT Warangal
            and started out testing quantitative strategies at WorldQuant BRAIN.
          </p>
          <p>
            Today I build software that can read a claim, search a financial report, or turn hours of
            video into searchable text. In my claims project, for example, an agent sends uncertain
            results to a person for review.
          </p>
          <button className="guide-launch" onClick={() => setGuide(true)}>
            <AudioLines size={20} />
            Meet my virtual guide
          </button>
        </div>
      </div>
      {guide && <Guide close={() => setGuide(false)} />}
      <div className="pipeline" id="architecture" data-reveal>
        <div className="process-head">
          <h3>Inside a claims pipeline</h3>
          <span className="mono">Step 0{index + 1} / 05</span>
        </div>
        <div className="steps" role="group" aria-label="Select a processing step">
          {stages.map(({ name, icon: Icon }, i) => (
            <button key={name} aria-pressed={index === i} aria-label={name} onClick={() => setIndex(i)}>
              <span>
                <Icon size={22} />
              </span>
              <b>{name}</b>
            </button>
          ))}
        </div>
        <div className="readout" aria-live="polite" key={index}>
          <p>
            <strong>{stages[index].name}</strong>
            {stages[index].detail}
          </p>
          <code>{stages[index].result}</code>
        </div>
      </div>
    </section>
  );
}
