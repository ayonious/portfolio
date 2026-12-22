"use client";

import { useEffect, useState } from "react";
import { MoonIcon, SunIcon } from "./icons/SidebarIcons";

type Theme = "light" | "dark";

// Persist only on an explicit choice, so nothing is stored before the visitor acts.
function applyTheme(theme: Theme, persist = false) {
  document.documentElement.classList.toggle("dark", theme === "dark");
  if (persist) window.localStorage.setItem("theme", theme);
}

export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    // A ?theme= link wins over the saved choice for this visit, without being saved.
    const urlTheme = new URLSearchParams(window.location.search).get("theme");
    const savedTheme = urlTheme ?? window.localStorage.getItem("theme");
    const preferredTheme = window.matchMedia("(prefers-color-scheme: dark)")
      .matches
      ? "dark"
      : "light";
    const initialTheme = savedTheme === "dark" || savedTheme === "light"
      ? savedTheme
      : preferredTheme;

    setTheme(initialTheme);
    applyTheme(initialTheme);

    // The header and menu each render a toggle: follow the page so neither goes stale.
    const root = document.documentElement;
    const observer = new MutationObserver(() =>
      setTheme(root.classList.contains("dark") ? "dark" : "light"),
    );
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === "light" ? "dark" : "light";
    setTheme(nextTheme);
    applyTheme(nextTheme, true);
  };

  const nextTheme = theme === "light" ? "dark" : "light";
  const actionLabel = `Switch to ${nextTheme} theme`;

  return (
    <div className="group relative">
      <button
        type="button"
        aria-label={actionLabel}
        title={actionLabel}
        onClick={toggleTheme}
        className="hover-lift peer flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl text-[var(--accent)] hover:bg-[var(--accent-soft)]"
      >
        {theme === "light" ? <MoonIcon /> : <SunIcon />}
      </button>
      <span
        role="tooltip"
        className="sidebar-tooltip absolute top-12 right-0 w-max max-w-44 group-hover:opacity-100 peer-focus-visible:opacity-100"
      >
        {actionLabel}
      </span>
    </div>
  );
}
