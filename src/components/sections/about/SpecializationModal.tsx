"use client";

import { useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import type { GoogleSpecialization } from "./types";
import CertificateViewer from "./CertificateViewer";
import s from "./CertificateViewer.module.css";

export default function SpecializationModal({
  specialization,
  onClose,
}: {
  specialization: GoogleSpecialization;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    el.showModal();
    return () => el.close();
  }, []);
  return createPortal(
    <dialog
      className={s.modal}
      ref={dialog}
      aria-label={specialization.title}
      onClose={(e) => {
        if (e.target === e.currentTarget && !e.currentTarget.open) onClose();
      }}
      onClick={(e) => {
        if (e.target !== e.currentTarget) return;
        const box = e.currentTarget.getBoundingClientRect();
        if (
          e.clientX < box.left ||
          e.clientX > box.right ||
          e.clientY < box.top ||
          e.clientY > box.bottom
        )
          e.currentTarget.close();
      }}
    >
      <CertificateViewer
        cert={specialization}
        close={() => dialog.current?.close()}
      />
    </dialog>,
    document.body,
  );
}
