import { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef, type ReactNode } from "react";

export type ThemeId = "classic" | "neo-motion" | "aurora-pro";

export interface ThemeConfig {
  id: ThemeId;
  name: string;
  description: string;
  features: string[];
  preview: {
    bg: string;
    cardBg: string;
    accent: string;
    accentGrad: string;
    textColor: string;
    mutedColor: string;
    sidebarBg: string;
  };
}

export const THEMES: ThemeConfig[] = [
  {
    id: "classic",
    name: "Classic",
    description: "Original system appearance with clean, minimal design. The way it was built.",
    features: ["Original colors", "Original cards", "Original sidebar", "No visual changes"],
    preview: {
      bg: "#F8FAFC",
      cardBg: "#FFFFFF",
      accent: "#5B21B6",
      accentGrad: "linear-gradient(135deg, #5B21B6, #7C3AED)",
      textColor: "#0F172A",
      mutedColor: "#6B7280",
      sidebarBg: "#111827",
    },
  },
  {
    id: "neo-motion",
    name: "Neo Motion",
    description: "Futuristic glassmorphism with frosted panels, floating UI, and elegant micro-interactions.",
    features: ["Glassmorphism cards", "Frosted blur panels", "Floating navigation", "Animated gradients", "Ripple effects"],
    preview: {
      bg: "linear-gradient(135deg, #EDE9FE 0%, #DBEAFE 50%, #FCE7F3 100%)",
      cardBg: "rgba(255,255,255,0.55)",
      accent: "#7C3AED",
      accentGrad: "linear-gradient(135deg, #7C3AED, #3B82F6)",
      textColor: "#1E1B4B",
      mutedColor: "#6366F1",
      sidebarBg: "rgba(17, 24, 39, 0.92)",
    },
  },
  {
    id: "aurora-pro",
    name: "Aurora Pro",
    description: "Enterprise premium dashboard with aurora gradients, rich cards, and professional SaaS aesthetics.",
    features: ["Aurora gradients", "Premium shadows", "Rich dashboard cards", "Animated backgrounds", "High-quality typography"],
    preview: {
      bg: "linear-gradient(160deg, #0F172A 0%, #1E1B4B 40%, #0F172A 100%)",
      cardBg: "rgba(30, 41, 59, 0.8)",
      accent: "#A78BFA",
      accentGrad: "linear-gradient(135deg, #7C3AED, #06B6D4)",
      textColor: "#F1F5F9",
      mutedColor: "#94A3B8",
      sidebarBg: "#0B1120",
    },
  },
];

const STORAGE_KEY = "merch-theme";

function getStoredTheme(): ThemeId {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && ["classic", "neo-motion", "aurora-pro"].includes(stored)) {
      return stored as ThemeId;
    }
  } catch {}
  return "classic";
}

const THEME_CONFIG_MAP: Record<ThemeId, ThemeConfig> = {
  classic: THEMES[0],
  "neo-motion": THEMES[1],
  "aurora-pro": THEMES[2],
};

interface ThemeContextValue {
  theme: ThemeId;
  setTheme: (id: ThemeId) => void;
  themeConfig: ThemeConfig;
  isTransitioning: boolean;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "classic",
  setTheme: () => {},
  themeConfig: THEMES[0],
  isTransitioning: false,
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeId>(getStoredTheme);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const transitionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const previousThemeRef = useRef<ThemeId>(theme);

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current) {
        clearTimeout(transitionTimerRef.current);
      }
    };
  }, []);

  const setTheme = useCallback((id: ThemeId) => {
    if (id === previousThemeRef.current) return;

    if (transitionTimerRef.current) {
      clearTimeout(transitionTimerRef.current);
    }

    setIsTransitioning(true);
    setThemeState(id);
    previousThemeRef.current = id;

    try {
      localStorage.setItem(STORAGE_KEY, id);
    } catch {}

    transitionTimerRef.current = setTimeout(() => {
      setIsTransitioning(false);
      transitionTimerRef.current = null;
    }, 400);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("theme-classic", "theme-neo-motion", "theme-aurora-pro");
    root.classList.add(`theme-${theme}`);
  }, [theme]);

  const themeConfig = useMemo(() => THEME_CONFIG_MAP[theme], [theme]);

  const value = useMemo<ThemeContextValue>(
    () => ({ theme, setTheme, themeConfig, isTransitioning }),
    [theme, setTheme, themeConfig, isTransitioning]
  );

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
