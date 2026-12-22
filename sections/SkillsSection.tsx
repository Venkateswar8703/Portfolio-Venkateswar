import { SKILL_CATEGORIES } from "@/data/portfolioData";
import { Braces, BrainCircuit, Cloud, Cpu, Film, Plus, Search, Workflow } from "lucide-react";

const icons = [Braces, Workflow, Cpu, Search, Cloud, BrainCircuit, Film];

export function SkillsSection() {
  return (
    <section className="section toolkit" id="skills">
      <div className="shell split">
        <div data-reveal>
          <div className="kicker mono">04 / Skills</div>
          <h2>
            Tools of <br />
            the <em>trade.</em>
          </h2>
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
                  {category.skills.map((skill) => (
                    <span key={skill}>{skill}</span>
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
