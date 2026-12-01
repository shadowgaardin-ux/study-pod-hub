import { Moon, Palette, Sun } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useTheme } from "@/hooks/use-theme";

const LABELS = { soft: "Soft colour", light: "Light", dark: "Dark" } as const;

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const Icon = theme === "dark" ? Moon : theme === "light" ? Sun : Palette;
  const next = theme === "soft" ? "light" : theme === "light" ? "dark" : "soft colour";

  return (
    <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label={`${LABELS[theme]} theme. Switch to ${next} mode`} title={`${LABELS[theme]} theme`}>
      <Icon className="size-5" />
    </Button>
  );
}
