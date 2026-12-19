"use client";

import { createContext, useContext, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { Expand, FileCode2, X } from "lucide-react";

import s from "./reader.module.css";

export const OpenCapture = createContext<(index: number) => void>(() => {});
export function Capture({
  src,
  caption,
  position,
}: {
  src: string;
  caption: string;
  position: number;
}) {
  const open = useContext(OpenCapture);

  return (
    <button
      className={s.capture}
      type="button"
      onClick={() => open(position)}
      aria-label={"Expand " + caption}
    >
      <Image alt={caption} width={1280} height={800} unoptimized src={src} />
      <span>
        {caption}
        <Expand size={15} />
      </span>
    </button>
  );
}

export function FilePreview({ name, text }: { name: string; text: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className={s.fileButton} onClick={() => setOpen(true)}>
        <FileCode2 size={15} />
        {name}
      </button>
      {open &&
        createPortal(
          <dialog
            ref={(node) => {
              if (node && !node.open) node.showModal();
            }}
            onClose={() => setOpen(false)}
            aria-label={name}
            className={s.file}
          >
            <span>
              {name}
              <button aria-label="Close file" onClick={() => setOpen(false)}>
                <X size={20} />
              </button>
            </span>
            <code>{text}</code>
          </dialog>,
          document.body,
        )}
    </>
  );
}

export function IncidentLink() {
  return (
    <button
      className={s.fileButton}
      onClick={() => {
        const node = document.getElementById("report-9");
        node?.scrollIntoView({ block: "start", behavior: "instant" });
        node?.focus({ preventScroll: true });
      }}
    >
      Read the incident report
    </button>
  );
}
