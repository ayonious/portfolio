"use client";

import { useEffect, useRef, useState } from "react";
import { accentPalette, type Accent } from "../config/theme";

function isAccent(value: string | null): value is Accent {
  return accentPalette.some((option) => option.value === value);
}

// Persist only on an explicit choice, so nothing is stored before the visitor acts.
function applyAccent(accent: Accent, persist = false) {
  document.documentElement.dataset.accent = accent;
  if (persist) window.localStorage.setItem("accent", accent);
}

export default function ColorPalette() {
  const [accent, setAccent] = useState<Accent>("blue");
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // A ?color= link wins over the saved choice for this visit, without being saved.
    const urlAccent = new URLSearchParams(window.location.search).get("color");
    const savedAccent = window.localStorage.getItem("accent");
    const initialAccent = isAccent(urlAccent)
      ? urlAccent
      : isAccent(savedAccent) ? savedAccent : "blue";

    setAccent(initialAccent);
    applyAccent(initialAccent);

    // The header and menu each render a palette: follow the page so neither goes stale.
    const root = document.documentElement;
    const observer = new MutationObserver(() => {
      const current = root.dataset.accent ?? null;
      if (isAccent(current)) setAccent(current);
    });
    observer.observe(root, { attributes: true, attributeFilter: ["data-accent"] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const closeOnOutsideClick = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", closeOnOutsideClick);
    return () => document.removeEventListener("mousedown", closeOnOutsideClick);
  }, []);

  const currentColor = accentPalette.find((option) => option.value === accent)?.color;

  return (
    <div ref={containerRef} className="group relative">
      <button
        type="button"
        aria-label="Choose accent color"
        aria-expanded={open}
        title="Choose accent color"
        onClick={() => setOpen((current) => !current)}
        className="hover-lift peer flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl hover:bg-[var(--accent-soft)]"
      >
        <span
          aria-hidden="true"
          className="h-4 w-4 rounded-full"
          style={{ backgroundColor: currentColor }}
        />
      </button>

      {!open && (
        <span
          role="tooltip"
          className="sidebar-tooltip absolute top-12 left-1/2 w-max max-w-44 -translate-x-1/2 group-hover:opacity-100 peer-focus-visible:opacity-100"
        >
          Choose color palette
        </span>
      )}

      {open && (
        <div className="absolute top-12 left-1/2 z-20 flex -translate-x-1/2 flex-col gap-1 rounded-xl border border-slate-200 bg-white p-2 shadow-lg dark:border-slate-700 dark:bg-slate-900">
          {accentPalette.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-label={`Use ${option.name} accent`}
              aria-pressed={accent === option.value}
              title={option.name}
              onClick={() => {
                setAccent(option.value);
                applyAccent(option.value, true);
                setOpen(false);
              }}
              className="hover-lift flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <span
                aria-hidden="true"
                className="h-4 w-4 rounded-full"
                style={{ backgroundColor: option.color }}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
