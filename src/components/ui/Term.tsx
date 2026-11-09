"use client";
import Link from "next/link";
import { type ReactNode, useId, useState } from "react";
import { messages, useMessages } from "@/i18n";
import { useGlossary } from "@/i18n/content/glossary";
import { usePrefs } from "@/store/prefs";

/**
 * Inline glossary term. Shows the definition on hover or keyboard focus without
 * blocking the workspace. When beginner hints are off it renders plain text.
 */
const M = messages({ en: { glossary: "Glossary →" }, tr: { glossary: "Sözlük →" } });

export function Term({ id, children }: { id: string; children?: ReactNode }) {
  const entry = useGlossary().byId.get(id);
  const m = useMessages(M);
  const hints = usePrefs((s) => s.settings.beginnerHints);
  const [open, setOpen] = useState(false);
  const tipId = useId();
  if (!entry) return <>{children}</>;
  if (!hints) return <>{children ?? entry.term}</>;
  return (
    <span className="relative inline-block" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <span
        tabIndex={0}
        aria-describedby={open ? tipId : undefined}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        className="cursor-help underline decoration-faint decoration-dotted underline-offset-2"
      >
        {children ?? entry.term}
      </span>
      {open && (
        <span
          id={tipId}
          role="tooltip"
          className="absolute top-full left-0 z-40 mt-1 block w-64 rounded border border-line-strong bg-overlay p-2 text-left text-2xs leading-snug font-normal text-fg normal-case shadow-lg"
        >
          <span className="block font-semibold text-accent-strong">{entry.term}</span>
          <span className="mt-0.5 block text-muted">{entry.short}</span>
          <Link href={`/glossary#${entry.id}`} className="mt-1 block text-accent hover:underline">
            {m.glossary}
          </Link>
        </span>
      )}
    </span>
  );
}
