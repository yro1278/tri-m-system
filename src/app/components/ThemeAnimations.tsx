import { useEffect, useRef, memo, type ReactNode } from "react";
import { motion, useInView, useAnimation } from "framer-motion";
import { useTheme } from "../../lib/theme";

/* ═══════════════════════════════════════════════════════════════════════════════
   ThemeTransition — applies crossfade class during theme switch.
   Uses direct DOM manipulation to avoid React re-renders on the children tree.
   ═══════════════════════════════════════════════════════════════════════════════ */

export const ThemeTransition = memo(function ThemeTransition({ children }: { children: ReactNode }) {
  const { isTransitioning } = useTheme();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (isTransitioning) {
      el.classList.add("theme-transitioning");
    } else {
      el.classList.remove("theme-transitioning");
    }
  }, [isTransitioning]);

  return <div ref={ref}>{children}</div>;
});

/* ═══════════════════════════════════════════════════════════════════════════════
   FadeInSection — fade-up animation when element scrolls into view.
   Only active for neo-motion and aurora-pro themes.
   ═══════════════════════════════════════════════════════════════════════════════ */

export const FadeInSection = memo(function FadeInSection({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const { theme } = useTheme();
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-40px" });
  const controls = useAnimation();

  const shouldAnimate = theme !== "classic";

  useEffect(() => {
    if (shouldAnimate && isInView) {
      controls.start("visible");
    }
  }, [isInView, shouldAnimate, controls]);

  if (!shouldAnimate) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      className={className}
      initial="hidden"
      animate={controls}
      variants={{
        hidden: { opacity: 0, y: 18 },
        visible: {
          opacity: 1,
          y: 0,
          transition: {
            duration: 0.5,
            delay,
            ease: [0.16, 1, 0.3, 1],
          },
        },
      }}
    >
      {children}
    </motion.div>
  );
});

/* ═══════════════════════════════════════════════════════════════════════════════
   ThemeCard — adds hover lift + glow for non-classic themes.
   Uses CSS transitions instead of Framer Motion for better performance.
   ═══════════════════════════════════════════════════════════════════════════════ */

export const ThemeCard = memo(function ThemeCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const { theme } = useTheme();

  if (theme === "classic") {
    return <div className={className}>{children}</div>;
  }

  return (
    <div
      className={className}
      style={{
        transition: "transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.25s cubic-bezier(0.16, 1, 0.3, 1)",
        willChange: "transform",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-2px)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0)";
      }}
    >
      {children}
    </div>
  );
});

/* ═══════════════════════════════════════════════════════════════════════════════
   ThemeButton — adds ripple + glow effect for non-classic themes.
   Uses CSS transitions instead of Framer Motion for better performance.
   ═══════════════════════════════════════════════════════════════════════════════ */

export const ThemeButton = memo(function ThemeButton({
  children,
  className = "",
  onClick,
  disabled,
  style,
}: {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  disabled?: boolean;
  style?: React.CSSProperties;
}) {
  const { theme } = useTheme();
  const isAnimated = !disabled && theme !== "classic";

  return (
    <button
      className={className}
      onClick={onClick}
      disabled={disabled}
      style={{
        ...style,
        transition: isAnimated
          ? "transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.2s ease"
          : style?.transition,
      }}
      onMouseEnter={(e) => {
        if (isAnimated) e.currentTarget.style.transform = "scale(1.02)";
      }}
      onMouseLeave={(e) => {
        if (isAnimated) e.currentTarget.style.transform = "scale(1)";
      }}
      onMouseDown={(e) => {
        if (isAnimated) e.currentTarget.style.transform = "scale(0.98)";
      }}
      onMouseUp={(e) => {
        if (isAnimated) e.currentTarget.style.transform = "scale(1)";
      }}
    >
      {children}
    </button>
  );
});

/* ═══════════════════════════════════════════════════════════════════════════════
   PageTransition — wraps page content with fade animation on active page change.
   Uses CSS transitions instead of Framer Motion for better performance.
   ═══════════════════════════════════════════════════════════════════════════════ */

export const PageTransition = memo(function PageTransition({
  children,
  pageKey,
}: {
  children: ReactNode;
  pageKey: string;
}) {
  const { theme } = useTheme();
  const ref = useRef<HTMLDivElement>(null);
  const prevKeyRef = useRef(pageKey);

  useEffect(() => {
    if (prevKeyRef.current !== pageKey && ref.current && theme !== "classic") {
      const el = ref.current;
      el.style.opacity = "0";
      el.style.transform = "translateY(10px)";

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          el.style.transition = "opacity 0.35s cubic-bezier(0.16, 1, 0.3, 1), transform 0.35s cubic-bezier(0.16, 1, 0.3, 1)";
          el.style.opacity = "1";
          el.style.transform = "translateY(0)";

          const onEnd = () => {
            el.style.transition = "";
            el.removeEventListener("transitionend", onEnd);
          };
          el.addEventListener("transitionend", onEnd);
        });
      });
    }
    prevKeyRef.current = pageKey;
  }, [pageKey, theme]);

  if (theme === "classic") {
    return <>{children}</>;
  }

  return (
    <div ref={ref}>
      {children}
    </div>
  );
});

/* ═══════════════════════════════════════════════════════════════════════════════
   AuroraBackground — animated ambient aurora glow for Aurora Pro.
   Uses CSS animations instead of Framer Motion for better GPU utilization.
   Only renders when aurora-pro theme is active.
   ═══════════════════════════════════════════════════════════════════════════════ */

export const AuroraBackground = memo(function AuroraBackground() {
  const { theme } = useTheme();

  if (theme !== "aurora-pro") return null;

  return (
    <div
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden"
      aria-hidden="true"
    >
      <div
        className="absolute -top-1/2 -left-1/4 w-[80vw] h-[80vh] rounded-full aurora-orb-1"
        style={{
          background: "radial-gradient(circle, rgba(124, 58, 237, 0.06) 0%, transparent 70%)",
          filter: "blur(60px)",
          willChange: "transform",
        }}
      />
      <div
        className="absolute -bottom-1/3 -right-1/4 w-[70vw] h-[70vh] rounded-full aurora-orb-2"
        style={{
          background: "radial-gradient(circle, rgba(6, 182, 212, 0.04) 0%, transparent 70%)",
          filter: "blur(60px)",
          willChange: "transform",
        }}
      />
    </div>
  );
});
