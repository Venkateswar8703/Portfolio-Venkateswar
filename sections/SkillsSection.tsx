import { MotionHeading } from "@/components/MotionHeading";
import type { CSSProperties } from "react";
import { SKILL_CATEGORIES } from "@/data/portfolioData";
import { Braces, BrainCircuit, Cloud, Cpu, Film, Plus, Search, Workflow } from "lucide-react";

const icons = [Braces, Workflow, Cpu, Search, Cloud, BrainCircuit, Film];

// A varying cross-section makes the wireframe roll in three dimensions
// while the browser only has to rotate a single group.
function Gyroscope() {
  return (
    <svg
      aria-hidden="true"
      className="gyro"
      viewBox="-238 -182 476 364"
      fill="none"
      stroke="currentColor"
    >
      <defs>
        <radialGradient id="core">
          <stop stopColor="#fff4d7" />
          <stop offset=".11" stopColor="#ff8c37" />
          <stop offset=".31" stopColor="#ff6417" stopOpacity=".42" />
          <stop offset="1" stopColor="#ec4c12" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g strokeOpacity=".45" strokeWidth=".8">
        <path d="M-216 0H216 M0 -166V166" strokeDasharray="1 6" />
        <circle r="144" strokeDasharray="2 6" />
        <path d="M-216 -132h13m-6.5 -6.5v13M203 -132h13m-6.5 -6.5v13M-216 132h13m-6.5 -6.5v13M203 132h13m-6.5 -6.5v13" />
      </g>
      <circle r="62" fill="url(#core)" stroke="none" />
      <g transform="rotate(-26) scale(1 .66)">
        <g className="spindle" strokeWidth="1.05">
          {Array.from({ length: 72 }, (_, i) => {
            const phase = (i * Math.PI) / 12;
            return (
              <ellipse
                key={i}
                cx="112"
                rx={(41 + 20 * Math.sin(phase)).toFixed(2)}
                ry="81"
                transform={`rotate(${i * 5})`}
                stroke={i % 12 === 0 ? "#ffc486" : "currentColor"}
                opacity={(0.65 + 0.26 * Math.cos(phase)).toFixed(2)}
              />
            );
          })}
        </g>
        <g className="counterweight">
          <circle r="201" opacity=".56" strokeWidth=".85" />
          <circle r="201" strokeWidth="3" strokeDasharray="120 480 4 7 4 7 4 890" />
          <ellipse cx="201" rx="4" ry="6" className="satellite" fill="#f8eacb" />
          <ellipse cx="-201" rx="4" ry="6" fill="currentColor" />
        </g>
      </g>
    </svg>
  );
}

export function SkillsSection() {
  return (
    <section className="section toolkit" id="skills">
      <div className="shell split">
        <div data-reveal>
          <div className="kicker mono">04 / Skills</div>
          <MotionHeading text={"Tools of\nthe"} accent="trade." />
          <Gyroscope />
        </div>
        <div className="skill-list" data-reveal>
          {SKILL_CATEGORIES.map((category, index) => {
            const Icon = icons[index];
            return (
              <details key={category.title} open={index === 1}>
                <summary>
                  <Icon />
                  <span>{category.title}</span>
                  <Plus />
                </summary>
                <div>
                  {category.skills.map((skill, i) => (
                    <span key={skill} style={{ "--chip": i } as CSSProperties}>
                      {skill}
                    </span>
                  ))}
                </div>
              </details>
            );
          })}
        </div>
      </div>
    </section>
  );
}
