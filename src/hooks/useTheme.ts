import { useEffect, useState } from "react";
import { useStore } from "../store/useStore";

export function useTheme() {
  const { settings } = useStore();
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const root = window.document.documentElement;

    // Check system preference
    const systemPrefersDark = window.matchMedia(
      "(prefers-color-scheme: dark)",
    ).matches;

    const isDarkMode =
      settings.theme === "dark" ||
      (settings.theme === "system" && systemPrefersDark);

    if (isDarkMode) {
      root.classList.add("dark");
      setIsDark(true);
      document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute("content", "#1e1e1e");
    } else {
      root.classList.remove("dark");
      setIsDark(false);
      document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute("content", "#ffffff");
    }

    // Listener for system changes if 'system' is selected
    if (settings.theme === "system") {
      const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
      const handleChange = (e: MediaQueryListEvent) => {
        if (e.matches) {
          root.classList.add("dark");
          setIsDark(true);
        } else {
          root.classList.remove("dark");
          setIsDark(false);
        }
      };
      mediaQuery.addEventListener("change", handleChange);
      return () => mediaQuery.removeEventListener("change", handleChange);
    }
  }, [settings.theme]);

  return { isDark };
}
