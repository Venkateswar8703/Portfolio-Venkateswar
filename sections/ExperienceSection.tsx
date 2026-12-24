import { MotionHeading } from "@/components/MotionHeading";
import { ChevronDown, GraduationCap } from "lucide-react";
import { EXPERIENCES, EDUCATION, ACHIEVEMENTS, LEADERSHIP } from "@/data/portfolioData";

export function ExperienceSection() {
  return (
    <section id="experience" className="section shell">
      <div data-reveal>
        <div className="kicker mono">03 / Experience</div>
        <MotionHeading text={"Where I’ve"} accent="worked." />
      </div>
      <div className="roles">
        {EXPERIENCES.map((role, i) => (
          <div className="role" key={role.company} data-reveal>
            <div>
              <p className="mono">{role.period}</p>
              <h3>{role.company}</h3>
              <span>{role.role}</span>
            </div>
            <div>
              <p>
                {i === 0
                  ? "I build retrieval and agent workflows with LangGraph, FastAPI, and AWS Bedrock. I also parallelized the processing of speech, images, and video."
                  : "I built and backtested equity strategies across global markets, looking at how shifts in market conditions affect returns and drawdowns."}
              </p>
              <div className="metrics">
                {[role.metrics[0], role.metrics[i === 0 ? 2 : 1]].map((m) => (
                  <div key={m.label}>
                    <strong aria-label={m.value}>
                      {Array.from(m.value, (char, i) =>
                        /[0-9]/.test(char) ? (
                          <b key={i} className="digit" aria-hidden="true">
                            <i
                              style={{ animationDelay: i * 65 + 170 + "ms" }}
                              data-reel={[1, 2, 3, 4, 5].map((n) => (Number(char) + n) % 10).join("\n")}
                            >
                              {char}
                            </i>
                          </b>
                        ) : (
                          <b aria-hidden="true" key={i}>
                            {char}
                          </b>
                        ),
                      )}
                    </strong>
                    <span>{m.label}</span>
                  </div>
                ))}
              </div>
              <details>
                <summary>
                  Work highlights <ChevronDown />
                </summary>
                <ul>
                  {role.achievements.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
                <p className="tech">{role.technologies.join("   /   ")}</p>
              </details>
            </div>
          </div>
        ))}
      </div>
      <div className="background-info">
        <section id="education" data-reveal>
          <div className="kicker mono">Education</div>
          <GraduationCap size={40} color="var(--accent)" />
          <h3>{EDUCATION.institution}</h3>
          <p>{EDUCATION.degree}</p>
          <span className="tech">{EDUCATION.period}</span>
          <details>
            <summary>
              Courses and leadership <ChevronDown />
            </summary>
            <p>{EDUCATION.coursework.join(", ")}</p>
            <ul>
              {LEADERSHIP.map((l) => (
                <li key={l.role}>
                  {l.role}, {l.organization} ({l.period})
                </li>
              ))}
            </ul>
          </details>
        </section>
        <section id="achievements" data-reveal>
          <div className="kicker mono">Recognition</div>
          {ACHIEVEMENTS.map((a) => (
            <details key={a.title}>
              <summary>
                <span>
                  {a.title}
                  <small>{a.subtitle}</small>
                </span>
                <ChevronDown />
              </summary>
              <p>{a.description}</p>
            </details>
          ))}
        </section>
      </div>
    </section>
  );
}
