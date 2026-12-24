"use client";

import { MotionHeading } from "@/components/MotionHeading";
import { useState } from "react";
import { Github, Minus, Plus } from "lucide-react";
import { PROJECTS, type Project } from "@/data/portfolioData";
import { ProjectArt } from "@/components/ProjectArt";
import { Modal } from "@/components/Modal";

const categories = ["All", ...Array.from(new Set(PROJECTS.map((p) => p.category)))];
const titles = [
  "Multi-agent claims processing",
  "Financial AI assistant",
  "ADGM compliance agent",
  "Logistics AI tracker",
  "Number plate recognition",
  "Crowd detection and counting",
  "DockerForge",
  "Video-to-text pipeline",
];

export function ProjectsSection() {
  const [category, setCategory] = useState("All");
  const [all, setAll] = useState(false);
  const [selected, select] = useState<Project | null>(null);
  const filtered = PROJECTS.filter((p) => category === "All" || p.category === category);
  const visible = all ? filtered : filtered.slice(0, 4);
  return (
    <section id="projects" className="section work">
      <div className="shell">
        <div className="work-head" data-reveal>
          <div>
            <div className="kicker mono">02 / Portfolio</div>
            <MotionHeading text={"Selected"} accent="work." />
          </div>
          <div className="filters" role="group" aria-label="Filter projects">
            {categories.map((c) => (
              <button
                key={c}
                aria-pressed={c === category}
                onClick={() => {
                  setCategory(c);
                  setAll(false);
                }}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
        <div className="project-grid">
          {visible.map((project) => {
            const id = PROJECTS.indexOf(project);
            return (
              <article key={project.id} className="project">
                <button
                  onPointerMove={(e) => {
                    if (e.pointerType !== "mouse") return;
                    const button = e.currentTarget;
                    const rect = button.getBoundingClientRect();
                    button.style.setProperty("--pointer-x", e.clientX - rect.left + "px");
                    button.style.setProperty("--pointer-y", e.clientY - rect.top + "px");
                    button.style.setProperty(
                      "--tilt-x",
                      (0.5 - (e.clientY - rect.top) / rect.height) * 8 + "deg",
                    );
                    button.style.setProperty(
                      "--tilt-y",
                      ((e.clientX - rect.left) / rect.width - 0.5) * 10 + "deg",
                    );
                  }}
                  onPointerLeave={(e) => {
                    e.currentTarget.style.removeProperty("--tilt-x");
                    e.currentTarget.style.removeProperty("--tilt-y");
                  }}
                  onClick={() => select(project)}
                  aria-label={`View ${project.title}`}
                  aria-haspopup="dialog"
                >
                  <ProjectArt id={id} />
                  <span className="project-info">
                    <span>
                      <span className="project-name">{titles[id]}</span>
                      <span className="tech">{project.technologies.slice(0, 3).join("    /    ")}</span>
                    </span>
                    <span className="round">
                      <Plus />
                    </span>
                  </span>
                </button>
              </article>
            );
          })}
        </div>
        {filtered.length > 4 && (
          <button
            className="action line all-projects"
            onClick={() => {
              if (all) document.getElementById("projects")?.scrollIntoView();
              setAll(!all);
            }}
          >
            {all ? <Minus size={17} /> : <Plus size={17} />}
            {all ? "Show fewer projects" : `View all ${filtered.length} projects`}
          </button>
        )}
        {selected && (
          <Modal label={selected.title} close={() => select(null)}>
            <div className="case-study">
              <div className="kicker mono">{selected.category}</div>
              <h3>{selected.title}</h3>
              <p>{selected.description}</p>
              <ul>
                {selected.capabilities.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
              <p className="tech">{selected.technologies.join("   /   ")}</p>
              <a
                href={selected.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="action light"
              >
                <Github size={19} />
                View on GitHub
              </a>
            </div>
          </Modal>
        )}
      </div>
    </section>
  );
}
