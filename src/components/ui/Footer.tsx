"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUp, ArrowUpRight, Mail, SlidersHorizontal } from "lucide-react";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import SignalWaves from "../SignalWaves";
import s from "./Footer.module.css";

const groups = [
  {
    heading: "Portfolio",
    links: [
      ["Home", "/"],
      ["About", "/about"],
      ["Skills", "/skills"],
      ["Certificates", "/#credentials"],
      ["Résumé", "/resume"],
    ],
  },
  {
    heading: "Explore",
    links: [
      ["Defense", "/#defense"],
      ["Flagship projects", "/#independent-projects"],
      ["Case studies", "/#projects"],
      ["Terminal", "/#terminal"],
      ["Contact", "/contact"],
    ],
  },
  {
    heading: "Policies",
    links: [
      ["Privacy policy", "/privacy-policy"],
      ["Terms & conditions", "/terms-and-conditions"],
      ["Cookie policy", "/cookie-policy"],
      ["Security policy", "/security-policy"],
      ["Responsible disclosure", "/responsible-disclosure"],
    ],
  },
];

export default function Footer() {
  const pathname = usePathname();
  function toTop() {
    window.scrollTo({
      top: 0,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  return (
    <footer className={s.footer}>
      <SignalWaves className={s.waves} />
      <div className={s.inner}>
        <div className={s.content}>
          <div className={s.brand}>
            <p>
              <span /> Security operations
            </p>
            <Link href="/" className={s.name}>
              Jothish <span>Gandham</span>
            </Link>
            <a className={s.contact} href="/contact">
              Get in touch <ArrowUpRight size={18} />
            </a>
            <div className={s.social}>
              <a
                href="https://github.com/jothish-blip"
                target="_blank"
                rel="noreferrer"
              >
                <FaGithub />
                GitHub
              </a>
              <a
                href="https://www.linkedin.com/in/jothish-gandham-5b90b334a/"
                target="_blank"
                rel="noreferrer"
              >
                <FaLinkedin />
                LinkedIn
              </a>
              <a href="mailto:jothishgandham2@gmail.com">
                <Mail size={16} />
                Email
              </a>
            </div>
          </div>
          {groups.map(({ heading, links }) => (
            <nav key={heading} aria-label={`Footer ${heading}`}>
              <h3>{heading}</h3>
              {links.map(([title, url]) => (
                <Link
                  prefetch={false}
                  href={url}
                  aria-current={pathname === url ? "page" : undefined}
                  key={url}
                >
                  {title}
                </Link>
              ))}
            </nav>
          ))}
        </div>
        <div className={s.base}>
          <small>© {new Date().getFullYear()} Jothish Gandham</small>
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event("portfolio-privacy"))}
          >
            <SlidersHorizontal size={15} />
            Privacy preferences
          </button>
          <button type="button" onClick={toTop}>
            Back to top <ArrowUp size={17} />
          </button>
        </div>
      </div>
    </footer>
  );
}
