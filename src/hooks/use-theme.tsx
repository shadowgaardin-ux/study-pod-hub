import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

export type Theme = "soft" | "light" | "dark";
const STORAGE_KEY = "study-notes-theme";
const MOTION_KEY = "study-notes-reduced-motion";

interface ThemeContextValue {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  reducedMotion: boolean;
  setReducedMotion: (reduced: boolean) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "soft",
  setTheme: () => {},
  toggleTheme: () => {},
  reducedMotion: false,
  setReducedMotion: () => {},
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>("soft");
  const [reducedMotion, setReducedMotionState] = useState(false);

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "light" || stored === "dark" || stored === "soft") setThemeState(stored);
    setReducedMotionState(window.localStorage.getItem(MOTION_KEY) === "true");
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.classList.toggle("soft", theme === "soft");
    document.documentElement.style.colorScheme = theme === "dark" ? "dark" : "light";
  }, [theme]);

  useEffect(() => {
    document.documentElement.classList.toggle("reduce-motion", reducedMotion);
  }, [reducedMotion]);

  const setTheme = useCallback((next: Theme) => {
    window.localStorage.setItem(STORAGE_KEY, next);
    setThemeState(next);
  }, []);

  const toggleTheme = useCallback(() => {
    const next: Theme = theme === "soft" ? "light" : theme === "light" ? "dark" : "soft";
    setTheme(next);
  }, [theme, setTheme]);

  const setReducedMotion = useCallback((reduced: boolean) => {
    window.localStorage.setItem(MOTION_KEY, String(reduced));
    setReducedMotionState(reduced);
  }, []);

  return <ThemeContext.Provider value={{ theme, setTheme, toggleTheme, reducedMotion, setReducedMotion }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
