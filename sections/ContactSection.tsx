import { Horizon } from "@/components/Horizon";
import { MotionHeading } from "@/components/MotionHeading";
import { PERSONAL_INFO as info } from "@/data/portfolioData";
import { ContactForm } from "@/components/ContactForm";
import { Download, Github, Linkedin } from "lucide-react";

export function ContactSection() {
  return (
    <section id="contact" className="section contact">
      <Horizon />
      <div className="shell split">
        <div data-reveal>
          <div className="kicker mono">05 / Contact</div>
          <MotionHeading text={"Let’s"} accent="talk." />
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
