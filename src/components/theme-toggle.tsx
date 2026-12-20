import { useEffect, useState } from "react";

type Mode = "light" | "dark" | "system";

function applyTheme(mode: Mode) {
  const root = document.documentElement;
  const preferDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const dark = mode === "dark" || (mode === "system" && preferDark);
  root.classList.toggle("dark", dark);
  root.dataset.theme = dark ? "dark" : "light";
}

export function ThemeToggle() {
  const [mode, setMode] = useState<Mode>("system");

  useEffect(() => {
    try {
      const saved = (localStorage.getItem("ll-theme") as Mode) || "system";
      setMode(saved);
      applyTheme(saved);
    } catch {
      applyTheme("system");
    }
  }, []);

  function cycle() {
    const next: Mode = mode === "system" ? "light" : mode === "light" ? "dark" : "system";
    setMode(next);
    try {
      localStorage.setItem("ll-theme", next);
    } catch {
      /* ignore */
    }
    applyTheme(next);
  }

  const label = mode === "dark" ? "🌙" : mode === "light" ? "☀️" : "💻";

  return (
    <button
      type="button"
      onClick={cycle}
      className="shrink-0 rounded-full border border-line bg-card px-2 py-1 text-sm"
      title={`Theme: ${mode}`}
      aria-label={`Theme mode ${mode}`}
    >
      {label}
    </button>
  );
}
