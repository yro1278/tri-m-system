import { useState, memo, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme, THEMES, type ThemeId } from "../../lib/theme";
import { CheckCircle, Sparkles, Layers, Zap, Eye, Palette } from "lucide-react";

const THEME_ICONS: Record<ThemeId, React.ComponentType<any>> = {
  classic: Layers,
  "neo-motion": Sparkles,
  "aurora-pro": Zap,
};

/* Mini dashboard preview rendered inside each card */
const DashboardPreview = memo(function DashboardPreview({ themeId }: { themeId: ThemeId }) {
  const t = useMemo(() => THEMES.find((m) => m.id === themeId)!, [themeId]);
  const isDark = themeId === "aurora-pro";
  const isGlass = themeId === "neo-motion";
  const cardBg = isGlass ? "rgba(255,255,255,0.45)" : isDark ? "rgba(30,41,59,0.8)" : "#FFFFFF";
  const cardBorder = isDark ? "rgba(51,65,85,0.5)" : isGlass ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.06)";
  const barColor = isGlass ? "rgba(255,255,255,0.15)" : isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)";

  const kpiCards = useMemo(() => [1, 2, 3], []);
  const chartBars = useMemo(() => [40, 65, 50, 80, 60, 90, 70, 85, 55, 75, 65, 80], []);
  const tableRows = useMemo(() => [1, 2, 3], []);
  const sidebarBars = useMemo(() => [0, 1, 2, 3, 4], []);

  return (
    <div className="h-36 w-full relative overflow-hidden" style={{ background: t.preview.bg }}>
      {/* Sidebar */}
      <div
        className="absolute left-0 top-0 bottom-0 w-11 flex flex-col items-center pt-3 gap-2.5"
        style={{
          background: isDark ? "rgba(11,17,32,0.95)" : isGlass ? "rgba(17,24,39,0.88)" : "#111827",
          borderRight: `1px solid ${isDark ? "rgba(51,65,85,0.4)" : "rgba(255,255,255,0.08)"}`,
        }}
      >
        <div className="w-6 h-6 rounded-md" style={{ background: t.preview.accentGrad }} />
        {sidebarBars.map((i) => (
          <div key={i} className="w-7 h-1.5 rounded-full" style={{ background: i === 0 ? `${t.preview.accent}88` : barColor }} />
        ))}
      </div>

      {/* Content area */}
      <div className="absolute left-13 right-2 top-2 space-y-1.5">
        {/* Top bar */}
        <div className="flex gap-1.5">
          <div className="h-2.5 flex-1 rounded-md" style={{ background: cardBg, border: `1px solid ${cardBorder}` }} />
          <div className="h-2.5 w-8 rounded-md" style={{ background: t.preview.accentGrad }} />
        </div>

        {/* KPI row */}
        <div className="flex gap-1.5">
          {kpiCards.map((i) => (
            <div key={i} className="flex-1 h-11 rounded-lg p-1.5 space-y-1" style={{ background: cardBg, border: `1px solid ${cardBorder}`, backdropFilter: isGlass ? "blur(8px)" : "none" }}>
              <div className="h-1 w-6 rounded-full" style={{ background: barColor }} />
              <div className="h-2 w-8 rounded-full" style={{ background: t.preview.accentGrad, opacity: 0.7 }} />
            </div>
          ))}
        </div>

        {/* Chart placeholder */}
        <div className="h-12 rounded-lg p-2 flex items-end gap-0.5" style={{ background: cardBg, border: `1px solid ${cardBorder}` }}>
          {chartBars.map((h, i) => (
            <div key={i} className="flex-1 rounded-t" style={{ height: `${h}%`, background: t.preview.accentGrad, opacity: 0.5 + (i % 3) * 0.15 }} />
          ))}
        </div>

        {/* Table rows */}
        {tableRows.map((i) => (
          <div key={i} className="flex gap-1 items-center">
            <div className="h-1.5 flex-1 rounded-full" style={{ background: cardBg, border: `1px solid ${cardBorder}` }} />
            <div className="h-1.5 w-6 rounded-full" style={{ background: barColor }} />
          </div>
        ))}
      </div>
    </div>
  );
});

const ThemeSettings = memo(function ThemeSettings() {
  const { theme, setTheme } = useTheme();
  const [hoveredTheme, setHoveredTheme] = useState<ThemeId | null>(null);

  const themeCards = useMemo(
    () =>
      THEMES.map((t, idx) => ({
        ...t,
        idx,
        isActive: theme === t.id,
        isHovered: hoveredTheme === t.id,
        Icon: THEME_ICONS[t.id],
      })),
    [theme, hoveredTheme]
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <motion.div
          className="w-9 h-9 rounded-xl flex items-center justify-center"
          style={{ background: "linear-gradient(135deg, #5B21B6, #7C3AED)" }}
          whileHover={{ scale: 1.05, rotate: 5 }}
          transition={{ type: "spring", stiffness: 400, damping: 15 }}
        >
          <Palette size={16} className="text-white" />
        </motion.div>
        <div>
          <div className="text-sm font-bold" style={{ color: "#0F172A" }}>Theme Gallery</div>
          <div className="text-xs" style={{ color: "#6B7280" }}>Choose a visual theme for your dashboard</div>
        </div>
      </div>

      {/* Theme Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        {themeCards.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: t.idx * 0.1, type: "spring", stiffness: 280, damping: 22 }}
            onHoverStart={() => setHoveredTheme(t.id)}
            onHoverEnd={() => setHoveredTheme(null)}
            className="relative rounded-2xl overflow-hidden cursor-pointer group"
            style={{
              border: t.isActive ? "2px solid #5B21B6" : "2px solid #E5E7EB",
              boxShadow: t.isActive
                ? "0 12px 40px -8px rgba(91, 33, 182, 0.25), 0 0 0 1px rgba(91, 33, 182, 0.08)"
                : t.isHovered
                  ? "0 12px 36px -8px rgba(0,0,0,0.1)"
                  : "0 2px 12px -2px rgba(0,0,0,0.06)",
              transition: "border-color 0.3s ease, box-shadow 0.3s ease",
            }}
          >
            {/* Active badge */}
            <AnimatePresence>
              {t.isActive && (
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 500, damping: 25 }}
                  className="absolute top-3 right-3 z-20 px-2.5 py-1 rounded-full flex items-center gap-1.5"
                  style={{ background: "linear-gradient(135deg, #5B21B6, #7C3AED)", boxShadow: "0 2px 12px rgba(91,33,182,0.35)" }}
                >
                  <CheckCircle size={11} className="text-white" />
                  <span className="text-[9px] font-bold text-white">Active</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Preview */}
            <div className="relative overflow-hidden">
              <DashboardPreview themeId={t.id} />
              {/* Gradient overlay on hover */}
              <motion.div
                className="absolute inset-0 flex items-center justify-center"
                style={{ background: "rgba(0,0,0,0.3)" }}
                initial={{ opacity: 0 }}
                animate={{ opacity: t.isHovered || t.isActive ? 0 : 0 }}
                whileHover={{ opacity: 1 }}
                transition={{ duration: 0.25 }}
              >
                <motion.button
                  onClick={(e) => { e.stopPropagation(); setTheme(t.id); }}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white flex items-center gap-1.5"
                  style={{ background: "linear-gradient(135deg, #5B21B6, #7C3AED)", boxShadow: "0 4px 16px rgba(91,33,182,0.4)" }}
                  initial={{ scale: 0.9 }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Eye size={12} />
                  Preview
                </motion.button>
              </motion.div>
            </div>

            {/* Info */}
            <div className="px-4 py-3.5" style={{ background: "#FFFFFF", borderTop: "1px solid #F1F5F9" }}>
              <div className="flex items-center gap-2 mb-1.5">
                <div
                  className="w-7 h-7 rounded-lg flex items-center justify-center"
                  style={{ background: t.isActive ? "linear-gradient(135deg, #5B21B6, #7C3AED)" : "#F3F0FF" }}
                >
                  <t.Icon size={13} style={{ color: t.isActive ? "#fff" : "#5B21B6" }} />
                </div>
                <span className="text-sm font-bold" style={{ color: "#0F172A" }}>{t.name}</span>
              </div>
              <p className="text-[11px] leading-relaxed mb-3" style={{ color: "#6B7280" }}>{t.description}</p>

              {/* Feature chips */}
              <div className="flex flex-wrap gap-1 mb-3">
                {t.features.slice(0, 3).map((f) => (
                  <span key={f} className="text-[9px] font-semibold px-2 py-0.5 rounded-full" style={{ background: "#F3F0FF", color: "#7C3AED" }}>
                    {f}
                  </span>
                ))}
              </div>

              {/* Apply button */}
              <motion.button
                onClick={() => setTheme(t.id)}
                disabled={t.isActive}
                className="w-full py-2 rounded-xl text-xs font-bold transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
                style={{
                  background: t.isActive ? "#F3F0FF" : "linear-gradient(135deg, #5B21B6, #7C3AED)",
                  color: t.isActive ? "#7C3AED" : "#FFFFFF",
                  boxShadow: t.isActive ? "none" : "0 4px 16px -2px rgba(91,33,182,0.3)",
                }}
                whileHover={!t.isActive ? { scale: 1.02, boxShadow: "0 6px 24px -2px rgba(91,33,182,0.4)" } : {}}
                whileTap={!t.isActive ? { scale: 0.98 } : {}}
              >
                {t.isActive ? "Current Theme" : "Apply Theme"}
              </motion.button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
});

export default ThemeSettings;
