"use client";

import { useEffect, useState } from "react";

export default function ThemeToggle() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  useEffect(() => {
    const saved = localStorage.getItem("om-theme") as "dark" | "light" | null;
    const initial = saved || "dark";
    setTheme(initial);
    document.documentElement.setAttribute("data-theme", initial);
  }, []);

  function toggleTheme(next: "dark" | "light") {
    setTheme(next);
    localStorage.setItem("om-theme", next);
    document.documentElement.setAttribute("data-theme", next);
  }

  return (
    <div
      className="inline-flex items-center p-0.5 rounded-md border border-[var(--border-line)] bg-[var(--bg-elevated)] font-mono text-[10px] tracking-wider"
      role="group"
      aria-label="Theme Switch"
    >
      <button
        type="button"
        onClick={() => toggleTheme("light")}
        className={`px-2 py-1 rounded transition-colors cursor-pointer ${
          theme === "light"
            ? "bg-[var(--ink-main)] text-[var(--bg-canvas)] font-semibold"
            : "text-[var(--ink-muted)] hover:text-[var(--ink-main)]"
        }`}
      >
        LGT
      </button>
      <button
        type="button"
        onClick={() => toggleTheme("dark")}
        className={`px-2 py-1 rounded transition-colors cursor-pointer ${
          theme === "dark"
            ? "bg-[var(--accent)] text-[var(--accent-fg)] font-semibold"
            : "text-[var(--ink-muted)] hover:text-[var(--ink-main)]"
        }`}
      >
        DRK
      </button>
    </div>
  );
}
