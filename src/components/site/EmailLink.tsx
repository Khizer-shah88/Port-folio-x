"use client";

import type { MouseEvent, ReactNode } from "react";

type Props = { email: string; className?: string; children: ReactNode };

/**
 * Opens a new Gmail message on computers, where many people have no email app set up.
 * Phones, and browsers without JavaScript, use the normal email link.
 */
export function EmailLink({ email, className, children }: Props) {
  const open = (event: MouseEvent) => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    event.preventDefault();
    const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}`;
    window.open(gmail, "_blank", "noopener");
  };

  return (
    <a className={className} href={`mailto:${email}`} onClick={open}>
      {children}
    </a>
  );
}
