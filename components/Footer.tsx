import { Github, Linkedin, Mail } from "lucide-react";
import { PERSONAL_INFO } from "@/data/portfolioData";

export function Footer() {
  const { socials, name } = PERSONAL_INFO;
  return (
    <footer className="shell footer">
      <span>
        © {new Date().getFullYear()} {name}
      </span>
      <div>
        <a href={socials.github} aria-label="GitHub" target="_blank" rel="noopener noreferrer">
          <Github />
        </a>
        <a href={socials.linkedin} aria-label="LinkedIn" target="_blank" rel="noopener noreferrer">
          <Linkedin />
        </a>
        <a href={socials.email} aria-label="Email">
          <Mail />
        </a>
      </div>
      <a href="#hero">Back to top</a>
    </footer>
  );
}
