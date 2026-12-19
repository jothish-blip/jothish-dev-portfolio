"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  ArrowUpRight,
  Award,
  Check,
  ChevronLeft,
  ChevronRight,
  Expand,
  Minus,
  Plus,
  X,
} from "lucide-react";
import { trackEvent, TELEMETRY_EVENTS as events } from "@/lib/telemetry/events";
import HolographicBadgeCard from "@/components/ui/HolographicBadgeCard";
import GoogleGIcon from "./GoogleGIcon";
import type { GoogleSpecialization } from "./types";
import s from "./CertificateViewer.module.css";

function courseFragment(id: string) {
  return "#course-" + encodeURIComponent(id.toLowerCase().replace(/\s+/g, "-"));
}

function CertificateImage({ src, title }: { src: string; title: string }) {
  const imageDialog = useRef<HTMLDialogElement>(null);
  const [zoom, setZoom] = useState(1);
  return (
    <>
      <button
        type="button"
        className={s.preview}
        aria-haspopup="dialog"
        aria-label="Enlarge certificate"
        onClick={() => imageDialog.current?.showModal()}
      >
        <Image
          src={src}
          width={1200}
          height={628}
          unoptimized
          alt={title + " certificate"}
        />
        <span>
          <Expand size={15} /> Enlarge
        </span>
      </button>
      <dialog
        ref={imageDialog}
        className={s.lightbox}
        aria-label={title + " full size"}
        onClose={() => setZoom(1)}
      >
        <div className={s.zoomBar}>
          <span>{title}</span>
          <button
            type="button"
            aria-label="Zoom out"
            disabled={zoom === 1}
            onClick={() => setZoom(zoom - 1)}
          >
            <Minus size={18} />
          </button>
          <output>{zoom * 100}%</output>
          <button
            type="button"
            aria-label="Zoom in"
            disabled={zoom === 4}
            onClick={() => setZoom(zoom + 1)}
          >
            <Plus size={18} />
          </button>
          <button
            type="button"
            aria-label="Close enlarged certificate"
            onClick={() => imageDialog.current?.close()}
          >
            <X size={20} />
          </button>
        </div>
        <div className={s.canvas} tabIndex={0} aria-label="Certificate image">
          <Image
            src={src}
            width={1200}
            height={628}
            unoptimized
            style={{ width: zoom * 100 + "%" }}
            alt={title}
          />
        </div>
      </dialog>
    </>
  );
}

export default function CertificateViewer({
  cert,
  close,
}: {
  cert: GoogleSpecialization;
  close?: () => void;
}) {
  const [index, select] = useState(0);
  const viewer = useRef<HTMLDivElement>(null);
  const course = cert.courses[index - 1];
  const main = cert.professionalCertificate;
  const credential = course ?? main;
  const title = course?.title ?? cert.title;
  const Heading = close ? "h2" : "h1";
  const count = cert.courses.length;
  const fragment = course ? courseFragment(course.id) : "";

  // A link from the overlay should open the same course on its public page.
  useEffect(() => {
    if (close) return;
    const matchCourse = () =>
      select(
        cert.courses.findIndex(
          (item) => courseFragment(item.id) === location.hash,
        ) + 1,
      );
    const frame = requestAnimationFrame(matchCourse);
    window.addEventListener("hashchange", matchCourse);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", matchCourse);
    };
  }, [close, cert.courses]);

  useEffect(() => {
    const start = Date.now();
    trackEvent({
      type: events.GOOGLE_SPECIALIZATION_OPEN,
      metadata: { title: cert.title },
    });
    return () => {
      trackEvent({
        type: events.GOOGLE_SPECIALIZATION_CLOSE,
        metadata: {
          title: cert.title,
          duration_seconds: Math.round((Date.now() - start) / 1000),
        },
      });
    };
  }, [cert.title]);

  useEffect(() => {
    if (!course) return;
    const start = Date.now();
    const metadata = { course: course.title, specialization: cert.title };
    trackEvent({ type: events.GOOGLE_COURSE_OPEN, metadata });
    return () => {
      trackEvent({
        type: events.GOOGLE_COURSE_CLOSE,
        metadata: {
          ...metadata,
          duration_seconds: Math.round((Date.now() - start) / 1000),
        },
      });
    };
  }, [course, cert.title]);

  function change(next: number) {
    select(next);
    const el = viewer.current;
    if (!el) return;
    const dialog = el.closest("dialog");
    if (dialog) dialog.scrollTop = 0;
    else {
      const url = new URL(location.href);
      url.hash = next ? courseFragment(cert.courses[next - 1].id) : "";
      history.replaceState(history.state, "", url);
      if (el.getBoundingClientRect().top < 85)
        el.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }
  function verify(type: "certificate" | "course" | "badge") {
    trackEvent({ type: events.GOOGLE_VERIFY_CLICK, metadata: { type, title } });
  }

  return (
    <div className={s.viewer} ref={viewer}>
      <header className={s.top}>
        <span className={s.provider}>
          <GoogleGIcon />
        </span>
        <div className={s.name}>
          <small>
            {cert.provider} · {count} course certificates
          </small>
          <Heading>{cert.title}</Heading>
        </div>
        {close && (
          <button
            type="button"
            aria-label="Close certificate viewer"
            onClick={close}
          >
            <X size={21} />
          </button>
        )}
      </header>
      <div className={s.body}>
        <nav className={s.list} aria-label="Certificate directory">
          <button
            type="button"
            onClick={() => change(0)}
            aria-pressed={!course}
          >
            <Award size={20} />
            Main certificate
          </button>
          <h3>Course certificates</h3>
          {cert.courses.map((entry, i) => (
            <button
              type="button"
              key={entry.id}
              aria-pressed={index === i + 1}
              onClick={() => change(i + 1)}
            >
              <span>{String(i + 1).padStart(2, "0")}</span>
              {entry.title}
            </button>
          ))}
        </nav>
        <div className={s.detail}>
          <div className={s.controls}>
            <select
              aria-label="Select certificate"
              value={index}
              onChange={(event) => change(Number(event.target.value))}
            >
              <option value={0}>Main certificate</option>
              {cert.courses.map((entry, i) => (
                <option key={entry.id} value={i + 1}>
                  {i + 1}. {entry.title}
                </option>
              ))}
            </select>
            <span>
              {course ? `Course ${index} of ${count}` : "Main certificate"}
            </span>
            <button
              type="button"
              aria-label="Previous certificate"
              disabled={index === 0}
              onClick={() => change(index - 1)}
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              aria-label="Next certificate"
              disabled={index === count}
              onClick={() => change(index + 1)}
            >
              <ChevronRight size={18} />
            </button>
          </div>
          <article key={index} className={s.record}>
            <div aria-live="polite" aria-atomic="true">
              <h3>{course ? title : "Program overview"}</h3>
              <p>{course?.description ?? main.overview}</p>
            </div>
            <CertificateImage src={credential.image} title={title} />
            <div className={s.proof}>
              <span>Issued {credential.issuedDate}</span>
              <a
                href={credential.credentialUrl}
                target="_blank"
                rel="noreferrer"
                onClick={() => verify(course ? "course" : "certificate")}
              >
                Verify on Coursera <ArrowUpRight size={15} />
              </a>
            </div>
            <div className={s.notes}>
              <div>
                <h4>{course ? "Key takeaways" : "Learning outcomes"}</h4>
                <ul>
                  {(course?.takeaways ?? main.learningOutcomes).map((text) => (
                    <li key={text}>
                      <Check size={16} />
                      {text}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4>{course ? "Skills" : "Tools & skills"}</h4>
                <div className={s.tags}>
                  {(
                    course?.skills ?? [
                      ...main.coreTechnologies,
                      ...main.professionalSkills,
                    ]
                  ).map((text) => (
                    <span key={text}>{text}</span>
                  ))}
                </div>
              </div>
            </div>
            {!course && (
              <>
                <h4>Career relevance</h4>
                <p>{main.careerRelevance}</p>
                <a
                  className={s.badge}
                  href={cert.credlyBadge.badgeUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => verify("badge")}
                >
                  <HolographicBadgeCard>
                    <Image
                      src={cert.credlyBadge.image}
                      width={100}
                      height={100}
                      alt={cert.title + " badge"}
                    />
                  </HolographicBadgeCard>
                  <div>
                    <h4>Google badge · {cert.credlyBadge.issuedDate}</h4>
                    <p>{cert.credlyBadge.explanation}</p>
                    <span>
                      View on Credly <ArrowUpRight size={15} />
                    </span>
                  </div>
                </a>
              </>
            )}
            {course && (
              <button
                type="button"
                className={s.returnLink}
                onClick={() => change(0)}
              >
                <ChevronLeft size={16} />
                Back to main certificate
              </button>
            )}
            {close && (
              <a
                href={`/certificates/${cert.slug}${fragment}`}
                className={s.pageLink}
              >
                Open certificate page <ArrowUpRight size={15} />
              </a>
            )}
          </article>
        </div>
      </div>
    </div>
  );
}
