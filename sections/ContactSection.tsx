import { PERSONAL_INFO as info } from "@/data/portfolioData";
import { ContactForm } from "@/components/ContactForm";
import { Download, Github, Linkedin } from "lucide-react";

export function ContactSection() {
  return (
    <section id="contact" className="section contact">
      <svg
        viewBox="0 0 860 180"
        fill="none"
        className="contact-wave"
        aria-hidden="true"
        preserveAspectRatio="none"
      >
        {Array.from({ length: 29 }, (_, i) => (
          <path
            key={i}
            d={`M-10 ${29 + i * 4} C180 ${188 - i * 4} 280 ${-54 + i * 7} 448 ${80 + i * 2} S710 ${170 - i * 5} 870 82`}
          />
        ))}
      </svg>
      <div className="shell split">
        <div data-reveal>
          <div className="kicker mono">05 / Contact</div>
          <h2>
            Let’s <em>talk.</em>
          </h2>
          <p>
            I’m open to AI engineering roles and collaborations. Tell me about the problem you’re working
            on.
          </p>
          <a className="email" href={info.socials.email}>
            {info.email}
          </a>
          <div className="contact-links">
            <a href={info.socials.linkedin} target="_blank" rel="noopener noreferrer">
              <Linkedin />
              LinkedIn
            </a>
            <a href={info.socials.github} target="_blank" rel="noopener noreferrer">
              <Github />
              GitHub
            </a>
            <a href={info.resumePath} download>
              <Download />
              Résumé
            </a>
          </div>
        </div>
        <ContactForm />
      </div>
    </section>
  );
}
