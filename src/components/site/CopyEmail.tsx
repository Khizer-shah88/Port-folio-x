"use client";

import { useState } from "react";

export function CopyEmail({ email }: { email: string }) {
  const [label, setLabel] = useState("Copy address");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setLabel("Copied");
    } catch {
      setLabel("Couldn’t copy");
    }
    setTimeout(() => setLabel("Copy address"), 2000);
  };

  return (
    <button type="button" onClick={copy} aria-live="polite">
      {label}
    </button>
  );
}
