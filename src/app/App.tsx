import { useState, useEffect, useRef, useMemo, useCallback, memo } from "react";
import { createPortal } from "react-dom";
import { useIsMobile } from "../app/components/ui/use-mobile";
import {
  LayoutDashboard, ShoppingCart, Package, Truck, Star,
  ClipboardList, FileText, Activity, Brain, UserCog,
  ScrollText, Settings, Search, Bell, ChevronLeft, ChevronRight,
  ChevronDown, TrendingUp, TrendingDown, AlertTriangle, CheckCircle,
  XCircle, Download, Filter, Plus, MoreHorizontal, ArrowUpRight,
  ArrowDownRight, Zap, ShieldCheck, DollarSign, Boxes, Award,
  Target, Clock, Calendar, RefreshCw, Eye, Printer, Mail,
  PackageOpen, BarChart3, Users, LogOut, Moon, Sun,
  Minus, ChevronsUpDown, Info, Layers, PieChart, LineChart, X,
  CreditCard, QrCode, Receipt, CalendarClock, UserPlus, ListOrdered, Camera, Phone,
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, PieChart as RPieChart,
  Pie, Cell, Legend, ComposedChart, Line, RadarChart, Radar,
  PolarGrid, PolarAngleAxis, PolarRadiusAxis,
} from "recharts";
import { useAuth } from "../lib/auth";
import { apiFetch, getToken } from "../lib/api";
import { ImageWithFallback } from "./components/figma/ImageWithFallback";
import { exportToPDF, exportToExcel, exportToCSV, printReport, fetchReportData, showNotification, showLoadingOverlay, safeExport, type ReportExportConfig } from "../lib/reportUtils";
import NotificationBell from "./components/NotificationBell";
import ThemeSettings from "./components/ThemeSettings";
import { ThemeTransition, PageTransition, AuroraBackground } from "./components/ThemeAnimations";

// ─── CONSTANTS ─────────────────────────────────────────────────────────────────
const V = "var(--primary)";           // primary
const VL = "var(--primary-light)";    // primary light bg
const VD = "var(--primary-dark)";     // primary dark
const SB = "var(--sidebar-color)";    // sidebar bg
const BG = "var(--background)";       // main bg
const TX = "var(--foreground)";       // primary text
const TX2 = "var(--muted-foreground)"; // secondary text
const BD = "var(--border)";           // border
const SUCCESS = "var(--success)";
const WARNING = "var(--warning)";
const ERROR = "var(--error)";
const INFO = "var(--info)";

// Alpha variants for template literal usage
const V10 = "var(--primary-10)";
const V20 = "var(--primary-20)";
const V30 = "var(--primary-30)";
const V40 = "var(--primary-40)";

// ─── TYPES ─────────────────────────────────────────────────────────────────────
type NavKey =
  | "dashboard" | "sales" | "inventory"
  | "suppliers" | "evaluation" | "purchase-orders"
  | "reports" | "kpi" | "bi" | "users" | "audit" | "settings"
  | "pos" | "reservations" | "profile";

// ─── DATA HOOK ────────────────────────────────────────────────────────────────
const pieColors = [V, "var(--accent)", "var(--primary-border)", "var(--primary-border-light)", "var(--primary-30)"];

const iconMap: Record<string, React.ComponentType<any>> = { TrendingUp, AlertTriangle, Star, ShieldCheck, Target, Zap };

function useData(isAuthed: boolean) {
  const [salesTrendData, setSalesTrend] = useState<any[]>([]);
  const [categoryData, setCategoryData] = useState<any[]>([]);
  const [topProducts, setTopProducts] = useState<any[]>([]);
  const [purchaseOrders, setPurchaseOrders] = useState<any[]>([]);
  const [inventoryItems, setInventoryItems] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [biInsights, setBiInsights] = useState<any[]>([]);
  const [kpis, setKpis] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [supplierMetrics, setSupplierMetrics] = useState<any[]>([]);
  const [merchandise, setMerchandise] = useState<any[]>([]);
  const [salesTransactions, setSalesTransactions] = useState<any[]>([]);
  const [settings, setSettings] = useState<any[]>([]);
  const [reportTypes, setReportTypes] = useState<any[]>([]);
  const [scheduledReports, setScheduledReports] = useState<any[]>([]);
  const [posProducts, setPosProducts] = useState<any[]>([]);
  const [posSales, setPosSales] = useState<any[]>([]);
  const [reservations, setReservations] = useState<any[]>([]);
  const [aiInsights, setAiInsights] = useState<any>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiLastFetch, setAiLastFetch] = useState(0);
  const [loading, setLoading] = useState(true);

  const AI_COOLDOWN_MS = 10_000;

  const refresh = async () => {
    try {
      const [trend, cats, topProductsData, po, inv, audit, bi, kpiData, userData, suppliers, merch, salesTx, sets, rTypes, schReports, posProductsData, posSalesData, reservationsData] = await Promise.all([
        apiFetch<any[]>('/dashboard/sales-trend').catch(() => []),
        apiFetch<any[]>('/dashboard/category-breakdown').catch(() => []),
        apiFetch<any[]>('/dashboard/top-products').catch(() => []),
        apiFetch<any[]>('/purchase-orders').catch(() => []),
        apiFetch<any[]>('/inventory').catch(() => []),
        apiFetch<any[]>('/audit').catch(() => []),
        apiFetch<any[]>('/bi/insights').catch(() => []),
        apiFetch<any[]>('/kpi').catch(() => []),
        apiFetch<any[]>('/users').catch(() => []),
        apiFetch<any[]>('/suppliers/metrics').catch(() => []),
        apiFetch<any[]>('/merchandise').catch(() => []),
        apiFetch<any[]>('/sales/transactions').catch(() => []),
        apiFetch<any[]>('/settings').catch(() => []),
        apiFetch<any[]>('/reports/types').catch(() => []),
        apiFetch<any[]>('/reports/scheduled').catch(() => []),
        apiFetch<any[]>('/pos/products').catch(() => []),
        apiFetch<any[]>('/pos/sales').catch(() => []),
        apiFetch<any[]>('/reservations').catch(() => []),
      ]);
      setSalesTrend(trend);
      setCategoryData(cats);
      setTopProducts(topProductsData.map((p: any) => ({ rank: p.rank ?? p.rank_position, name: p.name, sku: p.sku, category: p.category, units: p.units ?? p.units_sold, revenue: p.revenue, margin: p.margin, stock: p.stock ?? p.stock_level, trend: p.trend || 'stable' })));
      setPurchaseOrders(po.map((o: any) => ({ id: o.order_id, supplier: o.supplier_name, date: o.order_date ? new Date(o.order_date).toLocaleDateString('en-US', {month:'short',day:'numeric',year:'numeric'}) : '', expected: o.expected_delivery ? new Date(o.expected_delivery).toLocaleDateString('en-US', {month:'short',day:'numeric',year:'numeric'}) : '', amount: o.amount, items: o.items_count, status: o.status })));
      setInventoryItems(inv.map((i: any) => ({ sku: i.sku, name: i.name, category: i.category, stock: i.stock, min: i.min_stock, max: i.max_stock, value: i.value, status: i.status })));
      setAuditLogs(audit.map((l: any) => ({ id: l.log_id, user: l.user_name, role: l.role, action: l.action, module: l.module, timestamp: l.created_at ? new Date(l.created_at).toLocaleString() : '', ip: l.ip_address, result: l.result })));
      setBiInsights(bi.map((b: any) => ({ ...b, icon: iconMap[b.icon] || TrendingUp, desc: b.description })));
      setKpis(kpiData.map((k: any) => ({ name: k.name, value: parseFloat(k.value), target: parseFloat(k.target), unit: k.unit, color: k.color })));
      setUsers(userData.map((u: any) => ({ name: u.name, email: u.email, role: u.role, dept: u.department, avatar_url: u.avatar_url || null, status: u.status, lastLogin: u.last_login ? new Date(u.last_login).toLocaleString() : 'Never' })));
      setSupplierMetrics(suppliers.map((s: any) => ({ name: s.name, quality: s.quality, delivery: s.delivery, cost: s.cost, reliability: s.reliability, rating: parseFloat(s.rating), spend: s.spend, status: s.status })));
      setMerchandise(merch);
      setSalesTransactions(salesTx);
      setSettings(sets);
      setReportTypes(rTypes);
      setScheduledReports(schReports);
      setPosProducts(posProductsData);
      setPosSales(posSalesData);
      setReservations(reservationsData);
    } catch(e) { console.error('Failed to load data', e); }
    setLoading(false);
  };

  const fetchAiInsights = useCallback(async (forceRefresh = false) => {
    if (!forceRefresh && Date.now() - aiLastFetch < AI_COOLDOWN_MS) return;
    if (aiLoading) return;

    setAiLoading(true);
    setAiError(null);
    setAiLastFetch(Date.now());

    const MAX_RETRIES = 2;
    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 65_000);
        const url = forceRefresh ? '/ai/insights?refresh=true' : '/ai/insights';
        const result = await apiFetch<any>(url, { signal: controller.signal });
        clearTimeout(timeout);
        setAiInsights(result);
        setAiLoading(false);
        return;
      } catch (e: any) {
        const isLast = attempt === MAX_RETRIES;
        if (isLast || e?.message === 'Unauthorized') {
          setAiError(e?.message || 'Failed to load AI insights');
          setAiLoading(false);
          return;
        }
        await new Promise((r) => setTimeout(r, (attempt + 1) * 2000));
      }
    }
    setAiLoading(false);
  }, [aiLoading, aiLastFetch]);

  useEffect(() => { if (isAuthed && getToken()) { refresh(); fetchAiInsights(); } else setLoading(false); }, [isAuthed, fetchAiInsights]);

  return { salesTrendData, categoryData, topProducts, purchaseOrders, inventoryItems, auditLogs, biInsights, kpis, users, supplierMetrics, merchandise, salesTransactions, settings, reportTypes, scheduledReports, posProducts, posSales, reservations, aiInsights, aiLoading, aiError, fetchAiInsights, pieColors, loading, refresh };
}

// ─── LOGIN FORM ──────────────────────────────────────────────────────────────
function LoginForm() {
  const { login } = useAuth();
  const [email, setEmail] = useState("s.laurent@company.com");
  const [password, setPassword] = useState("password123");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(""); setBusy(true);
    try { await login(email, password); }
    catch (err: any) { setError(err.message || "Login failed"); }
    finally { setBusy(false); }
  };

  return (
    <div className="flex h-screen items-center justify-center px-4 relative overflow-hidden" style={{ fontFamily: "'Inter', sans-serif" }}>
      {/* Animated gradient background */}
      <div className="absolute inset-0" style={{ background: "linear-gradient(135deg, #0F0F14 0%, #1a1025 30%, #1e1030 60%, #0F0F14 100%)" }} />
      
      {/* Decorative orbs */}
      <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full opacity-20 animate-float" style={{ background: "radial-gradient(circle, #5B21B6 0%, transparent 70%)" }} />
      <div className="absolute bottom-[-15%] right-[-5%] w-[400px] h-[400px] rounded-full opacity-15 animate-float" style={{ background: "radial-gradient(circle, #7C3AED 0%, transparent 70%)", animationDelay: "1.5s" }} />
      
      {/* Grid pattern overlay */}
      <div className="absolute inset-0 opacity-[0.03]"
        style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)", backgroundSize: "40px 40px" }} />

      <div className="w-full max-w-md relative z-10">
        {/* Logo & Brand */}
        <div className="text-center mb-8 animate-fade-in-up">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5" style={{ background: "linear-gradient(135deg, #5B21B6 0%, #7C3AED 100%)", boxShadow: "0 8px 32px rgba(91, 33, 182, 0.4)" }}>
            <Boxes size={28} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">MerchandiseMS</h1>
          <p className="text-sm mt-2" style={{ color: "var(--muted-foreground)" }}>Sign in to your management dashboard</p>
        </div>

        {/* Login Card */}
        <div className="bg-white/[0.07] backdrop-blur-xl rounded-3xl p-8 border border-white/[0.08] animate-fade-in-up" style={{ animationDelay: "100ms", boxShadow: "0 25px 60px -12px rgba(0, 0, 0, 0.5)" }}>
          <form onSubmit={handleSubmit}>
            {error && (
              <div className="mb-5 p-3.5 rounded-xl text-sm font-medium flex items-center gap-2 animate-scale-in" style={{ background: "var(--error-bg)", color: "var(--error-text)", border: "1px solid var(--error-border)" }} role="alert">
                <AlertTriangle size={16} />
                {error}
              </div>
            )}
            <div className="mb-5">
              <label htmlFor="login-email" className="block text-xs font-semibold mb-2" style={{ color: "var(--muted-foreground)" }}>Email or Username</label>
              <input id="login-email" type="text" value={email} onChange={e => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border text-sm focus:outline-none transition-all duration-200 input-modern"
                style={{ borderColor: "rgba(255,255,255,0.1)", color: "#fff", background: "rgba(255,255,255,0.05)" }} required />
            </div>
            <div className="mb-7">
              <label htmlFor="login-password" className="block text-xs font-semibold mb-2" style={{ color: "var(--muted-foreground)" }}>Password</label>
              <input id="login-password" type="password" value={password} onChange={e => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border text-sm focus:outline-none transition-all duration-200 input-modern"
                style={{ borderColor: "rgba(255,255,255,0.1)", color: "#fff", background: "rgba(255,255,255,0.05)" }} required />
            </div>
            <button type="submit" disabled={busy}
              className="btn-primary-modern w-full py-3 rounded-xl text-sm font-bold text-white flex items-center justify-center gap-2">
              {busy ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Signing in…
                </>
              ) : "Sign In"}
            </button>
          </form>
          
          <div className="mt-6 pt-5 border-t" style={{ borderColor: "rgba(255,255,255,0.08)" }}>
            <p className="text-xs text-center" style={{ color: "var(--muted-foreground)" }}>Demo: s.laurent@company.com / password123</p>
          </div>
        </div>

        {/* Footer text */}
        <p className="text-center text-xs mt-6" style={{ color: "var(--muted-foreground)" }}>
          MerchandiseMS SME Edition v2.1
        </p>
      </div>
    </div>
  );
}

// ─── MODAL COMPONENT ──────────────────────────────────────────────────────────
function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  useEffect(() => { closeRef.current?.focus(); }, []);
  useEffect(() => { const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onCloseRef.current(); }; document.addEventListener("keydown", handler); return () => document.removeEventListener("keydown", handler); }, []);
  return (
    <div className="modal-overlay fixed inset-0 z-50 flex items-center justify-center px-4" style={{ background: "rgba(0,0,0,0.45)", backdropFilter: "blur(4px)" }} onClick={onClose} role="dialog" aria-modal="true" aria-label={title}>
      <div className="modal-content bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[85vh] overflow-y-auto p-6 custom-scrollbar" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-base font-bold" style={{ color: TX }}>{title}</h3>
          <button ref={closeRef} onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors" aria-label="Close dialog"><X size={16} style={{ color: TX2 }} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ─── SIDEBAR NAV GROUPS ─────────────────────────────────────────────────────────
const navGroups = [
  {
    label: "Main",
    items: [
      { key: "dashboard" as NavKey, icon: LayoutDashboard, label: "Dashboard" },
      { key: "pos" as NavKey, icon: CreditCard, label: "Point of Sale" },
      { key: "reservations" as NavKey, icon: CalendarClock, label: "Reservations" },
      { key: "sales" as NavKey, icon: ShoppingCart, label: "Sales Management" },
      { key: "inventory" as NavKey, icon: Package, label: "Inventory" },
    ],
  },
  {
    label: "Procurement",
    items: [
      { key: "suppliers" as NavKey, icon: Truck, label: "Supplier Management" },
      { key: "evaluation" as NavKey, icon: Star, label: "Supplier Evaluation" },
      { key: "purchase-orders" as NavKey, icon: ClipboardList, label: "Purchase Orders", badge: "23" },
    ],
  },
  {
    label: "Analytics & BI",
    items: [
      { key: "reports" as NavKey, icon: FileText, label: "Reports" },
      { key: "kpi" as NavKey, icon: Activity, label: "KPI Monitoring" },
      { key: "bi" as NavKey, icon: Brain, label: "Business Intelligence" },
    ],
  },
  {
    label: "System",
    items: [
      { key: "users" as NavKey, icon: UserCog, label: "User Management" },
      { key: "audit" as NavKey, icon: ScrollText, label: "Audit Logs" },
      { key: "settings" as NavKey, icon: Settings, label: "Settings" },
    ],
  },
];

// ─── HELPERS ───────────────────────────────────────────────────────────────────
function cx(...c: (string | false | undefined | null)[]) { return c.filter(Boolean).join(" "); }

function useCountUp(target: number, duration = 1200) {
  const [v, setV] = useState(0);
  const ref = useRef<number | null>(null);
  useEffect(() => {
    if (ref.current !== null) cancelAnimationFrame(ref.current);
    const start = performance.now();
    const frame = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      setV(Math.round(ease * target));
      if (p < 1) ref.current = requestAnimationFrame(frame);
    };
    ref.current = requestAnimationFrame(frame);
    return () => { if (ref.current !== null) cancelAnimationFrame(ref.current); };
  }, [target, duration]);
  return v;
}

function Counter({ value, prefix = "", suffix = "" }: { value: number; prefix?: string; suffix?: string }) {
  const v = useCountUp(value);
  return <>{prefix}{v.toLocaleString()}{suffix}</>;
}

const TT_STYLE = {
  background: "var(--sidebar-color)",
  border: "none",
  borderRadius: 10,
  color: "var(--surface)",
  fontSize: 12,
  fontFamily: "Inter, sans-serif",
  padding: "10px 14px",
  boxShadow: "0 10px 25px rgba(0,0,0,0.25)",
};

const statusCfg: Record<string, { bg: string; text: string; dot: string }> = {
  Healthy:     { bg: "var(--success-bg)", text: "var(--success-text)", dot: SUCCESS },
  Low:         { bg: "var(--warning-bg)", text: "var(--warning-text)", dot: WARNING },
  Critical:    { bg: "var(--error-bg)", text: "var(--error-text)", dot: ERROR },
  Active:      { bg: "var(--success-bg)", text: "var(--success-text)", dot: SUCCESS },
  Suspended:   { bg: "var(--error-bg)", text: "var(--error-text)", dot: ERROR },
  Excellent:   { bg: "var(--primary-light)", text: "var(--primary)", dot: V },
  Good:        { bg: "var(--info-bg)", text: "var(--info-text)", dot: INFO },
  Review:      { bg: "var(--warning-bg)", text: "var(--warning-text)", dot: WARNING },
  Confirmed:   { bg: "var(--info-bg)", text: "var(--info-text)", dot: INFO },
  "In Transit":{ bg: "var(--success-bg)", text: "var(--success-text)", dot: SUCCESS },
  Pending:     { bg: "var(--warning-bg)", text: "var(--warning-text)", dot: WARNING },
  Draft:       { bg: "var(--surface)", text: TX2, dot: "var(--muted-foreground)" },
  Success:     { bg: "var(--success-bg)", text: "var(--success-text)", dot: SUCCESS },
  Failed:      { bg: "var(--error-bg)", text: "var(--error-text)", dot: ERROR },
  Completed:   { bg: "var(--success-bg)", text: "var(--success-text)", dot: SUCCESS },
  Voided:      { bg: "var(--error-bg)", text: "var(--error-text)", dot: ERROR },
  Ready:       { bg: "var(--info-bg)", text: "var(--info-text)", dot: INFO },
};

function StatusBadge({ label }: { label: string }) {
  const cfg = statusCfg[label] ?? { bg: "var(--surface-2)", text: TX2, dot: TX2 };
  return (
    <span className="badge-modern inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold"
      style={{ background: cfg.bg, color: cfg.text }}>
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: cfg.dot }} />
      {label}
    </span>
  );
}

function StarRow({ rating }: { rating: number }) {
  return (
    <span className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} size={11}
          className={i <= Math.round(rating) ? "fill-amber-400 text-amber-400" : "text-gray-200 fill-gray-200"} />
      ))}
      <span className="ml-1 text-xs font-semibold text-slate-500">{rating}</span>
    </span>
  );
}

// ─── SHARED UI ─────────────────────────────────────────────────────────────────
function Card({ children, className = "", p = true }: { children: React.ReactNode; className?: string; p?: boolean }) {
  return (
    <div className={cx("bg-white rounded-2xl border card-hover animate-fade-in-up", p && "p-6", className)}
      style={{ borderColor: BD, boxShadow: "0 1px 3px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.02)" }}>
      {children}
    </div>
  );
}

function PrimaryBtn({ children, icon: Icon, onClick, size = "md" }: {
  children?: React.ReactNode; icon?: React.ElementType; onClick?: () => void; size?: "sm" | "md";
}) {
  return (
    <button onClick={onClick}
      className={cx("btn-primary-modern inline-flex items-center gap-2 font-semibold rounded-xl text-white",
        size === "sm" ? "px-3 py-1.5 text-xs" : "px-4 py-2 text-sm"
      )}>
      {Icon && <Icon size={size === "sm" ? 12 : 14} />}
      {children}
    </button>
  );
}

function SecondaryBtn({ children, icon: Icon, onClick, size = "md" }: {
  children?: React.ReactNode; icon?: React.ElementType; onClick?: () => void; size?: "sm" | "md";
}) {
  return (
    <button onClick={onClick}
      className={cx("btn-modern inline-flex items-center gap-2 font-semibold rounded-xl border bg-white",
        size === "sm" ? "px-3 py-1.5 text-xs" : "px-4 py-2 text-sm"
      )}
      style={{ color: V, borderColor: V }}>
      {Icon && <Icon size={size === "sm" ? 12 : 14} />}
      {children}
    </button>
  );
}

function GhostBtn({ children, icon: Icon, onClick }: { children?: React.ReactNode; icon?: React.ElementType; onClick?: () => void }) {
  return (
    <button onClick={onClick}
      className="btn-modern inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-xl text-gray-600">
      {Icon && <Icon size={12} />}
      {children}
    </button>
  );
}

function SectionHead({ title, subtitle, children }: { title: string; subtitle?: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 mb-5">
      <div>
        <h3 className="text-base font-bold" style={{ color: TX }}>{title}</h3>
        {subtitle && <p className="text-xs mt-1" style={{ color: TX2 }}>{subtitle}</p>}
      </div>
      {children && <div className="flex items-center gap-2 shrink-0 flex-wrap">{children}</div>}
    </div>
  );
}

function SearchBar({ placeholder = "Search…", className = "" }: { placeholder?: string; className?: string }) {
  return (
    <div className={cx("flex items-center gap-2 border bg-white rounded-xl px-3 py-2 input-modern", className)} style={{ borderColor: BD }}>
      <Search size={14} style={{ color: TX2 }} />
      <input placeholder={placeholder}
        aria-label={placeholder}
        className="bg-transparent text-sm focus:outline-none flex-1"
        style={{ color: TX }} />
    </div>
  );
}

function PageHeader({ title, subtitle, children }: { title: string; subtitle?: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 animate-fade-in-up">
      <div>
        <h2 className="text-xl font-bold" style={{ color: TX }}>{title}</h2>
        {subtitle && <p className="text-sm mt-0.5" style={{ color: TX2 }}>{subtitle}</p>}
      </div>
      <div className="flex items-center gap-2 flex-wrap">{children}</div>
    </div>
  );
}

function TableBase({ headers, children }: { headers: string[]; children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm min-w-[640px]">
        <thead>
          <tr style={{ background: "linear-gradient(180deg, var(--surface) 0%, var(--surface-2) 100%)", borderBottom: `2px solid ${BD}` }}>
            {headers.map((h) => (
              <th key={h} className="text-left px-5 py-3.5 text-[11px] font-bold uppercase tracking-wider whitespace-nowrap" style={{ color: TX2 }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

function TableRow({ children, last = false }: { children: React.ReactNode; last?: boolean }) {
  return (
    <tr className="table-row-modern cursor-pointer"
      style={{ borderBottom: last ? "none" : `1px solid ${BD}` }}>
      {children}
    </tr>
  );
}

function Td({ children, mono = false }: { children: React.ReactNode; mono?: boolean }) {
  return (
    <td className={cx("px-5 py-3.5 text-sm", mono && "font-mono text-xs")} style={{ color: TX }}>
      {children}
    </td>
  );
}

function TdSub({ children }: { children: React.ReactNode }) {
  return <td className="px-5 py-3.5 text-xs" style={{ color: TX2 }}>{children}</td>;
}

function Pagination({ total, current = 1 }: { total: number; current?: number }) {
  return (
    <div className="px-5 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-2 border-t" style={{ borderColor: BD }}>
      <span className="text-xs" style={{ color: TX2 }}>Showing {Math.min(5, total)} of {total} records</span>
      <div className="flex items-center gap-1">
        {[1, 2, 3, "...", Math.ceil(total / 5)].map((p, i) => (
          <button key={i}
            className={cx("w-8 h-8 rounded-lg text-xs font-semibold transition-all duration-200",
              p === current ? "text-white shadow-md" : "hover:bg-gray-100"
            )}
            style={p === current ? { background: `linear-gradient(135deg, ${V} 0%, var(--accent) 100%)`, color: "#fff", boxShadow: `0 2px 8px ${V40}` } : { color: TX2 }}>
            {p}
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── KPI STAT CARD ─────────────────────────────────────────────────────────────
function KpiCard({ label, value, change, up, icon: Icon, iconBg, iconColor, prefix = "", suffix = "" }: {
  label: string; value: number; change: string; up: boolean;
  icon: React.ElementType; iconBg: string; iconColor: string;
  prefix?: string; suffix?: string;
}) {
  return (
    <Card className="stat-card-glow">
      <div className="flex items-start justify-between mb-4">
        <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: iconBg }}>
          <Icon size={20} style={{ color: iconColor }} />
        </div>
        <span className={cx("flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full",
          up ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"
        )}>
          {up ? <ArrowUpRight size={10} /> : <ArrowDownRight size={10} />}
          {change}
        </span>
      </div>
      <div className="text-2xl font-bold mb-1" style={{ color: TX }}>
        <Counter value={value} prefix={prefix} suffix={suffix} />
      </div>
      <div className="text-xs font-medium" style={{ color: TX2 }}>{label}</div>
    </Card>
  );
}

// ─── PAGES ─────────────────────────────────────────────────────────────────────

function DashboardPage({ data }: { data: ReturnType<typeof useData> }) {
  const { salesTrendData, categoryData, topProducts, inventoryItems, pieColors } = data;
  const kpiCards = [
    { label: "Total Sales (YTD)", value: 4788, change: "+24.8%", up: true, icon: DollarSign, iconBg: VL, iconColor: V, prefix: "$", suffix: "K" },
    { label: "Monthly Revenue", value: 632, change: "+8.3%", up: true, icon: TrendingUp, iconBg: "var(--info-bg)", iconColor: INFO, prefix: "$", suffix: "K" },
    { label: "Gross Profit (Jul)", value: 162, change: "+12.1%", up: true, icon: BarChart3, iconBg: "var(--success-bg)", iconColor: SUCCESS, prefix: "$", suffix: "K" },
    { label: "Active Suppliers", value: 47, change: "+2", up: true, icon: Truck, iconBg: "var(--warning-bg)", iconColor: WARNING },
    { label: "Inventory Value", value: 2840, change: "+4.2%", up: true, icon: Boxes, iconBg: VL, iconColor: V, prefix: "$", suffix: "K" },
    { label: "Low Stock Alerts", value: 6, change: "+2", up: false, icon: AlertTriangle, iconBg: "var(--error-bg)", iconColor: ERROR },
    { label: "Purchase Orders", value: 23, change: "-5", up: false, icon: ClipboardList, iconBg: "var(--warning-bg)", iconColor: WARNING },
    { label: "Sales Growth MoM", value: 8, change: "+1.2pp", up: true, icon: TrendingUp, iconBg: "var(--success-bg)", iconColor: SUCCESS, suffix: "%" },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="welcome-banner rounded-2xl px-4 py-7 md:px-8 flex items-center justify-between relative overflow-hidden animate-fade-in-up">
        <div className="absolute inset-0 opacity-[0.06]"
          style={{ backgroundImage: "radial-gradient(circle at 20% 50%, white 1px, transparent 1px), radial-gradient(circle at 80% 20%, white 1px, transparent 1px)", backgroundSize: "32px 32px" }} />
        <div className="relative">
          <p className="text-violet-200 text-sm font-medium mb-1">Good morning, Sophie ✨</p>
          <h1 className="text-white text-xl font-bold mb-1">Merchandising Management System</h1>
          <p className="text-violet-200 text-sm max-w-2xl leading-relaxed">
            Automated Report Generation · Real-Time KPI Monitoring · Supplier Evaluation · Business Intelligence
          </p>
        </div>
        <div className="relative hidden lg:flex items-center gap-6">
          {[
            { label: "System Status", val: "Online", icon: CheckCircle, ok: true },
            { label: "Last Updated", val: "Just now", icon: Clock, ok: true },
          ].map((item) => (
            <div key={item.label} className="text-center bg-white/10 rounded-xl px-4 py-3 backdrop-blur-sm">
              <div className="flex items-center gap-1.5 text-violet-200 text-xs mb-1 justify-center">
                <item.icon size={11} />
                {item.label}
              </div>
              <div className="flex items-center gap-1.5 text-white text-sm font-semibold justify-center">
                <div className="w-1.5 h-1.5 rounded-full" style={{ background: item.ok ? SUCCESS : ERROR }} />
                {item.val}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 stagger-children">
        {kpiCards.map((k) => <KpiCard key={k.label} {...k} />)}
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2 chart-card" p={false}>
          <div className="p-6 pb-0">
            <SectionHead title="Monthly Sales Trend" subtitle="Revenue, Sales & Profit — Jan to Dec 2026">
              <GhostBtn icon={Filter}>Filter</GhostBtn>
              <SecondaryBtn icon={Download} size="sm" onClick={() => safeExport('Sales Trend', 'Excel', () => ({
                title: "Monthly Sales Trend",
                headers: ["Month", "Revenue", "Sales", "Profit"],
                rows: salesTrendData.map((d: any) => [d.month, `$${d.revenue}K`, `$${d.sales}K`, `$${d.profit}K`]),
                summary: { "Total Revenue": `$${salesTrendData.reduce((s: number, d: any) => s + d.revenue, 0)}K`, "Total Sales": `$${salesTrendData.reduce((s: number, d: any) => s + d.sales, 0)}K` },
                totalRecords: salesTrendData.length,
              }))}>Export</SecondaryBtn>
            </SectionHead>
          </div>
          <div className="px-6 pb-6">
            <ResponsiveContainer width="100%" height={240}>
              <ComposedChart data={salesTrendData}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={V} stopOpacity={0.12} />
                    <stop offset="100%" stopColor={V} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={BD} vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: TX2, fontFamily: "Inter" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: TX2, fontFamily: "Inter" }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}K`} />
                <Tooltip contentStyle={TT_STYLE} formatter={(v: number) => [`$${v}K`, ""]} />
                <Area type="monotone" dataKey="revenue" stroke={V} strokeWidth={2.5} fill="url(#revGrad)" dot={false} name="Revenue" />
                <Line type="monotone" dataKey="sales" stroke={INFO} strokeWidth={1.5} dot={false} name="Sales" strokeDasharray="4 3" />
                <Line type="monotone" dataKey="profit" stroke={SUCCESS} strokeWidth={1.5} dot={false} name="Profit" />
              </ComposedChart>
            </ResponsiveContainer>
            <div className="flex items-center gap-5 mt-3">
              {[{ c: V, l: "Revenue" }, { c: INFO, l: "Sales", d: true }, { c: SUCCESS, l: "Profit" }].map((i) => (
                <div key={i.l} className="flex items-center gap-1.5 text-xs" style={{ color: TX2 }}>
                  <div className="h-0.5 w-5 rounded" style={{ background: i.d ? "transparent" : i.c, borderTop: i.d ? `2px dashed ${i.c}` : undefined }} />
                  {i.l}
                </div>
              ))}
            </div>
          </div>
        </Card>

        <Card className="chart-card flex flex-col" p={false}>
          <div className="px-6 pt-6 pb-2">
            <SectionHead title="Revenue Mix" subtitle="By product category" />
          </div>
          <div className="flex-1 flex flex-col justify-center px-6">
            <ResponsiveContainer width="100%" height={200}>
              <RPieChart>
                <Pie data={categoryData} cx="50%" cy="50%" innerRadius={55} outerRadius={82}
                  paddingAngle={3} dataKey="value" stroke="none">
                  {categoryData.map((_, i) => <Cell key={i} fill={pieColors[i % pieColors.length]} />)}
                </Pie>
                <Tooltip contentStyle={TT_STYLE} formatter={(v: number) => [`${v}%`, ""]} />
              </RPieChart>
            </ResponsiveContainer>
          </div>
          <div className="px-6 pb-6 space-y-2">
            {categoryData.map((d, i) => (
              <div key={d.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ background: pieColors[i % pieColors.length] }} />
                  <span style={{ color: TX2 }}>{d.name}</span>
                </div>
                <span className="font-bold" style={{ color: TX }}>{d.value}%</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Charts row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2 chart-card" p={false}>
          <div className="p-6 pb-0">
            <SectionHead title="Product Category Performance" subtitle="Sales volume by category">
              <GhostBtn icon={Filter}>Filter</GhostBtn>
            </SectionHead>
          </div>
          <div className="px-6 pb-6">
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={categoryData} barSize={32}>
                <CartesianGrid strokeDasharray="3 3" stroke={BD} vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: TX2, fontFamily: "Inter" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: TX2, fontFamily: "Inter" }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} />
                <Tooltip contentStyle={TT_STYLE} formatter={(v: number) => [`${v}%`, "Share"]} />
                <Bar dataKey="value" radius={[8, 8, 0, 0]}
                  fill={V}
                  activeBar={{ fill: VD }} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Low Stock Alerts */}
        <Card p={false}>
          <div className="p-6 pb-3">
            <SectionHead title="Low Stock Alerts">
              <span className="text-xs font-bold px-2.5 py-1 rounded-full" style={{ background: "var(--error-bg)", color: ERROR }}>
                {inventoryItems.filter(i => i.status !== "Healthy").length} items
              </span>
            </SectionHead>
          </div>
          <div className="px-6 pb-6 space-y-3 overflow-y-auto" style={{ maxHeight: 280 }}>
            {inventoryItems.filter(i => i.status !== "Healthy").map((item) => {
              const pct = (item.stock / item.min) * 100;
              const barColor = item.status === "Critical" ? ERROR : WARNING;
              return (
                <div key={item.sku} className="rounded-xl p-3.5 border card-hover" style={{ borderColor: BD }}>
                  <div className="flex items-start justify-between mb-2.5">
                    <div>
                      <div className="text-xs font-bold" style={{ color: TX }}>{item.name}</div>
                      <div className="text-[10px] font-mono mt-0.5" style={{ color: TX2 }}>{item.sku}</div>
                    </div>
                    <StatusBadge label={item.status} />
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: BD }}>
                      <div className="h-full rounded-full progress-animated" style={{ width: `${Math.min(pct, 100)}%`, background: barColor }} />
                    </div>
                    <span className="text-[10px] font-mono" style={{ color: TX2 }}>{item.stock}/{item.min}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Top Products Table */}
      <Card p={false}>
          <div className="p-6 border-b" style={{ borderColor: BD }}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold" style={{ color: TX }}>Top Selling Products</h3>
              <p className="text-xs mt-1" style={{ color: TX2 }}>Best performing SKUs — July 2026</p>
            </div>
            <div className="flex gap-2 flex-wrap">
              <SearchBar placeholder="Search products…" className="w-full sm:w-48" />
              <GhostBtn icon={Filter}>Filter</GhostBtn>
              <SecondaryBtn icon={Download} size="sm" onClick={() => safeExport('Top Products', 'Excel', () => ({
                title: "Top Selling Products",
                headers: ["Rank", "Product", "SKU", "Category", "Units Sold", "Revenue", "Margin", "Stock"],
                rows: topProducts.map((p: any) => [p.rank, p.name, p.sku, p.category, p.units, p.revenue, p.margin, p.stock]),
                summary: { "Total Products": String(topProducts.length) },
                totalRecords: topProducts.length,
              }))}>Export</SecondaryBtn>
            </div>
          </div>
        </div>
        <TableBase headers={["#", "Product", "SKU", "Category", "Units Sold", "Revenue", "Margin", "Stock", "Trend"]}>
          {topProducts.map((p, i) => (
            <TableRow key={p.sku} last={i === topProducts.length - 1}>
              <Td>
                <span className="w-7 h-7 rounded-lg inline-flex items-center justify-center text-xs font-bold"
                  style={{ background: i === 0 ? "var(--warning-bg)" : i === 1 ? "var(--muted)" : "var(--surface)", color: i === 0 ? "var(--warning-text)" : TX2 }}>
                  {p.rank}
                </span>
              </Td>
              <td className="px-5 py-3.5">
                <span className="text-sm font-semibold" style={{ color: TX }}>{p.name}</span>
              </td>
              <Td mono>{p.sku}</Td>
              <TdSub>{p.category}</TdSub>
              <td className="px-5 py-3.5 text-sm font-semibold" style={{ color: TX }}>{p.units.toLocaleString()}</td>
              <td className="px-5 py-3.5 text-sm font-bold" style={{ color: V }}>{p.revenue}</td>
              <TdSub>{p.margin}</TdSub>
              <Td mono>{p.stock}</Td>
              <td className="px-5 py-3.5">
                {p.trend === "up"
                  ? <TrendingUp size={14} style={{ color: SUCCESS }} />
                  : p.trend === "down"
                  ? <TrendingDown size={14} style={{ color: ERROR }} />
                  : <Minus size={14} style={{ color: TX2 }} />}
              </td>
            </TableRow>
          ))}
        </TableBase>
        <Pagination total={topProducts.length} />
      </Card>
    </div>
  );
}

function InventoryPage({ data }: { data: ReturnType<typeof useData> }) {
  const { inventoryItems, refresh } = data;
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ sku: "", name: "", category: "", stock: 0, min_stock: 50, max_stock: 200, value: "" });
  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try { await apiFetch('/inventory', { method: 'POST', body: JSON.stringify(form) }); setShowModal(false); setForm({ sku: "", name: "", category: "", stock: 0, min_stock: 50, max_stock: 200, value: "" }); refresh(); } catch(err: any) { alert(err.message); }
  };
  return (
    <div className="space-y-6">
      <PageHeader title="Inventory Management" subtitle="Real-time stock levels, valuation, and reorder management">
        <GhostBtn icon={Filter}>Filter</GhostBtn>
          <SecondaryBtn icon={Download} onClick={() => safeExport('Inventory', 'Excel', () => ({
            title: "Inventory Report",
            headers: ["SKU", "Name", "Category", "Stock", "Min", "Max", "Value", "Status"],
            rows: inventoryItems.map((item: any) => [item.sku, item.name, item.category, item.stock, item.min, item.max, item.value, item.status]),
            summary: { "Total Items": String(inventoryItems.length), "Healthy": String(inventoryItems.filter((i: any) => i.status === 'Healthy').length), "Low/Critical": String(inventoryItems.filter((i: any) => i.status !== 'Healthy').length) },
            totalRecords: inventoryItems.length,
          }))}>Export</SecondaryBtn>
        <PrimaryBtn icon={Plus} onClick={() => setShowModal(true)}>Add Item</PrimaryBtn>
      </PageHeader>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 stagger-children">
        {[
          { label: "Total SKUs", value: 312, icon: Boxes, iconBg: VL, iconColor: V },
          { label: "Healthy Stock", value: 274, icon: CheckCircle, iconBg: "var(--success-bg)", iconColor: SUCCESS },
          { label: "Low / Critical", value: 6, icon: AlertTriangle, iconBg: "var(--error-bg)", iconColor: ERROR },
          { label: "Total Value", value: 2840, icon: DollarSign, iconBg: "var(--warning-bg)", iconColor: WARNING },
        ].map((s) => (
          <Card key={s.label}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: s.iconBg }}>
                <s.icon size={18} style={{ color: s.iconColor }} />
              </div>
              <div>
                <div className="text-xl font-bold" style={{ color: TX }}>
                  {s.label === "Total Value" ? <Counter value={s.value} prefix="$" suffix="K" /> : <Counter value={s.value} />}
                </div>
                <div className="text-xs" style={{ color: TX2 }}>{s.label}</div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Card className="chart-card" p={false}>
        <div className="p-5 border-b flex flex-wrap items-center gap-3" style={{ borderColor: BD }}>
          <SearchBar placeholder="Search inventory…" className="flex-1 min-w-[200px] max-w-xs" />
          <select className="border rounded-xl px-3 py-2 text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500" style={{ borderColor: BD, color: TX2 }}>
            <option>All Categories</option>
            <option>Electronics</option>
            <option>Apparel</option>
            <option>Furniture</option>
            <option>Groceries</option>
          </select>
          <select className="border rounded-xl px-3 py-2 text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500" style={{ borderColor: BD, color: TX2 }}>
            <option>All Statuses</option>
            <option>Healthy</option>
            <option>Low</option>
            <option>Critical</option>
          </select>
          <div className="ml-auto flex gap-2">
            <SecondaryBtn icon={Printer} size="sm" onClick={() => {
              const config: ReportExportConfig = {
                title: "Inventory Report",
                headers: ["SKU", "Name", "Category", "Stock", "Min", "Max", "Value", "Status"],
                rows: inventoryItems.map((item: any) => [item.sku, item.name, item.category, item.stock, item.min, item.max, item.value, item.status]),
                summary: { "Total Items": String(inventoryItems.length), "Total Value": String(inventoryItems.reduce((s: number, i: any) => s + (parseFloat(i.value) || 0), 0)) },
                totalRecords: inventoryItems.length,
              };
              printReport(config);
            }}>PDF</SecondaryBtn>
            <SecondaryBtn icon={Download} size="sm" onClick={() => safeExport('Inventory', 'Excel', () => ({
              title: "Inventory Report",
              headers: ["SKU", "Name", "Category", "Stock", "Min", "Max", "Value", "Status"],
              rows: inventoryItems.map((item: any) => [item.sku, item.name, item.category, item.stock, item.min, item.max, item.value, item.status]),
              summary: { "Total Items": String(inventoryItems.length), "Healthy": String(inventoryItems.filter((i: any) => i.status === 'Healthy').length), "Low/Critical": String(inventoryItems.filter((i: any) => i.status !== 'Healthy').length) },
              totalRecords: inventoryItems.length,
            }))}>Excel</SecondaryBtn>
          </div>
        </div>
        <TableBase headers={["SKU", "Product Name", "Category", "Stock", "Min. Level", "Max. Level", "Value", "Status", ""]}>
          {inventoryItems.map((item, i) => {
            const pct = (item.stock / item.max) * 100;
            return (
              <TableRow key={item.sku} last={i === inventoryItems.length - 1}>
                <Td mono>{item.sku}</Td>
                <td className="px-5 py-3.5">
                  <span className="text-sm font-semibold" style={{ color: TX }}>{item.name}</span>
                </td>
                <TdSub>{item.category}</TdSub>
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-2">
                    <div className="w-20 h-1.5 rounded-full" style={{ background: BD }}>
                      <div className="h-full rounded-full progress-animated" style={{
                        width: `${pct}%`,
                        background: item.status === "Critical" ? ERROR : item.status === "Low" ? WARNING : SUCCESS,
                      }} />
                    </div>
                    <span className="text-xs font-semibold" style={{ color: TX }}>{item.stock}</span>
                  </div>
                </td>
                <Td mono>{item.min}</Td>
                <Td mono>{item.max}</Td>
                <td className="px-5 py-3.5 text-sm font-semibold" style={{ color: V }}>{item.value}</td>
                <Td><StatusBadge label={item.status} /></Td>
                <td className="px-5 py-3.5">
                  <button className="text-gray-400 hover:text-gray-600 transition-colors focus-visible:ring-2 focus-visible:ring-violet-500 rounded" aria-label="More options"><MoreHorizontal size={14} /></button>
                </td>
              </TableRow>
            );
          })}
        </TableBase>
        <Pagination total={312} />
      </Card>
      {showModal && (
        <Modal title="Add Inventory Item" onClose={() => setShowModal(false)}>
          <form onSubmit={handleAdd} className="space-y-4">
            <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>SKU</label><input required value={form.sku} onChange={e=>setForm({...form,sku:e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
            <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Name</label><input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
            <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Category</label><input required value={form.category} onChange={e=>setForm({...form,category:e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
            <div className="grid grid-cols-3 gap-3">
              <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Stock</label><input type="number" value={form.stock} onChange={e=>setForm({...form,stock:+e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
              <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Min Stock</label><input type="number" value={form.min_stock} onChange={e=>setForm({...form,min_stock:+e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
              <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Max Stock</label><input type="number" value={form.max_stock} onChange={e=>setForm({...form,max_stock:+e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
            </div>
            <button type="submit" className="btn-primary-modern w-full py-2.5 rounded-xl text-sm font-bold text-white" style={{background:V}}>Save Item</button>
          </form>
        </Modal>
      )}
    </div>
  );
}

function SuppliersPage({ data }: { data: ReturnType<typeof useData> }) {
  const { supplierMetrics, refresh } = data;
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: "", contact_person: "", email: "", phone: "", category: "Mixed" });
  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try { await apiFetch('/suppliers', { method: 'POST', body: JSON.stringify(form) }); setShowModal(false); setForm({ name: "", contact_person: "", email: "", phone: "", category: "Mixed" }); refresh(); } catch(err: any) { alert(err.message); }
  };
  return (
    <div className="space-y-6">
      <PageHeader title="Supplier Management" subtitle="47 active supplier relationships across all categories">
          <SecondaryBtn icon={Download} onClick={() => safeExport('Suppliers', 'Excel', () => ({
            title: "Supplier Report",
            headers: ["Supplier", "Quality", "Delivery", "Cost", "Reliability", "Rating", "Annual Spend", "Status"],
            rows: supplierMetrics.map((s: any) => [s.name, `${s.quality}%`, `${s.delivery}%`, `${s.cost}%`, `${s.reliability}%`, s.rating, s.spend, s.status]),
            summary: { "Total Suppliers": String(supplierMetrics.length), "Avg Rating": String((supplierMetrics.reduce((s: number, m: any) => s + m.rating, 0) / supplierMetrics.length).toFixed(1)) },
            totalRecords: supplierMetrics.length,
          }))}>Export</SecondaryBtn>
        <PrimaryBtn icon={Plus} onClick={() => setShowModal(true)}>Add Supplier</PrimaryBtn>
      </PageHeader>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2 chart-card flex flex-col" p={false}>
          <div className="px-6 pt-6 pb-2">
            <SectionHead title="Performance Radar" subtitle="Multi-dimensional comparison — top 3 suppliers" />
          </div>
          <div className="flex-1 flex items-center justify-center px-6 pb-4">
            <ResponsiveContainer width="100%" height={280}>
              <RadarChart outerRadius="88%" data={[
                { metric: "Quality", A: 94, B: 78, C: 87 },
                { metric: "Delivery", A: 91, B: 84, C: 97 },
                { metric: "Cost Eff.", A: 87, B: 92, C: 74 },
                { metric: "Reliability", A: 96, B: 80, C: 89 },
                { metric: "Support", A: 92, B: 75, C: 84 },
              ]}>
                <PolarGrid stroke={BD} />
                <PolarAngleAxis dataKey="metric" tick={{ fontSize: 11, fill: TX2, fontFamily: "Inter" }} />
                <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 9, fill: TX2 }} />
                <Radar name="TechSource" dataKey="A" stroke={V} fill={V} fillOpacity={0.15} strokeWidth={2} />
                <Radar name="GlobalTrade" dataKey="B" stroke={INFO} fill={INFO} fillOpacity={0.1} strokeWidth={1.5} />
                <Radar name="FastLogix" dataKey="C" stroke={SUCCESS} fill={SUCCESS} fillOpacity={0.1} strokeWidth={1.5} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontFamily: "Inter", fontSize: 11, color: TX2 }} />
                <Tooltip contentStyle={TT_STYLE} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="flex flex-col self-start" p={false}>
          <div className="px-6 pt-6 pb-2">
            <SectionHead title="Overall Scores" subtitle="Composite performance index" />
          </div>
          <div className="px-6 pb-6 overflow-hidden flex flex-col">
            <div className="overflow-y-auto space-y-4 supplier-scroll max-h-[240px]">
              {supplierMetrics.map((s) => {
                const score = Math.round((s.quality + s.delivery + s.reliability) / 3);
                return (
                  <div key={s.name}>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-semibold truncate min-w-0 mr-2" style={{ color: TX }}>{s.name}</span>
                      <span className="text-xs font-bold shrink-0 tabular-nums" style={{ color: score >= 88 ? V : score >= 78 ? WARNING : ERROR }}>{score}</span>
                    </div>
                    <div className="h-2 rounded-full" style={{ background: BD }}>
                      <div className="h-full rounded-full" style={{
                        width: `${score}%`,
                        background: score >= 88 ? V : score >= 78 ? WARNING : ERROR,
                      }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </Card>
      </div>

      <Card p={false}>
        <div className="p-5 border-b flex flex-wrap items-center gap-3" style={{ borderColor: BD }}>
          <SearchBar placeholder="Search suppliers…" className="flex-1 min-w-[200px] max-w-xs" />
          <div className="ml-auto flex gap-2">
            <SecondaryBtn icon={Printer} size="sm" onClick={() => {
              const config: ReportExportConfig = {
                title: "Supplier Report",
                headers: ["Supplier", "Quality", "Delivery", "Cost", "Reliability", "Rating", "Annual Spend", "Status"],
                rows: supplierMetrics.map((s: any) => [s.name, `${s.quality}%`, `${s.delivery}%`, `${s.cost}%`, `${s.reliability}%`, s.rating, s.spend, s.status]),
                summary: { "Total Suppliers": String(supplierMetrics.length) },
                totalRecords: supplierMetrics.length,
              };
              printReport(config);
            }}>PDF</SecondaryBtn>
            <SecondaryBtn icon={Download} size="sm" onClick={() => safeExport('Suppliers', 'Excel', () => ({
              title: "Supplier Report",
              headers: ["Supplier", "Quality", "Delivery", "Cost", "Reliability", "Rating", "Annual Spend", "Status"],
              rows: supplierMetrics.map((s: any) => [s.name, `${s.quality}%`, `${s.delivery}%`, `${s.cost}%`, `${s.reliability}%`, s.rating, s.spend, s.status]),
              summary: { "Total Suppliers": String(supplierMetrics.length) },
              totalRecords: supplierMetrics.length,
            }))}>Excel</SecondaryBtn>
          </div>
        </div>
        <TableBase headers={["Supplier", "ID", "Category", "Orders", "Rating", "On-Time", "Defect Rate", "Annual Spend", "Status", ""]}>
          {supplierMetrics.map((s, i) => (
            <TableRow key={s.name} last={i === supplierMetrics.length - 1}>
              <td className="px-5 py-3.5">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl flex items-center justify-center text-white text-xs font-bold"
                    style={{ background: V }}>{s.name.charAt(0)}</div>
                  <span className="text-sm font-semibold" style={{ color: TX }}>{s.name}</span>
                </div>
              </td>
              <Td mono>{`SUP-00${i + 1}`}</Td>
              <TdSub>Mixed</TdSub>
              <Td>{[148, 92, 214, 67, 183][i]}</Td>
              <Td><StarRow rating={s.rating} /></Td>
              <td className="px-5 py-3.5 text-sm font-bold" style={{ color: s.delivery >= 90 ? SUCCESS : WARNING }}>{s.delivery}%</td>
              <td className="px-5 py-3.5 text-sm font-semibold" style={{ color: s.reliability >= 85 ? SUCCESS : ERROR }}>
                {[2.1, 4.8, 3.2, 0.9, 2.7][i]}%
              </td>
              <td className="px-5 py-3.5 text-sm font-bold" style={{ color: V }}>{s.spend}</td>
              <Td><StatusBadge label={s.status} /></Td>
              <td className="px-5 py-3.5">
                <button className="text-gray-400 hover:text-gray-600 transition-colors focus-visible:ring-2 focus-visible:ring-violet-500 rounded" aria-label="More options"><MoreHorizontal size={14} /></button>
              </td>
            </TableRow>
          ))}
        </TableBase>
        <Pagination total={47} />
      </Card>
      {showModal && (
        <Modal title="Add Supplier" onClose={() => setShowModal(false)}>
          <form onSubmit={handleAdd} className="space-y-4">
            <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Name</label><input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
            <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Contact Person</label><input value={form.contact_person} onChange={e=>setForm({...form,contact_person:e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Email</label><input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
              <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Phone</label><input value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
            </div>
            <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Category</label><input value={form.category} onChange={e=>setForm({...form,category:e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
            <button type="submit" className="btn-primary-modern w-full py-2.5 rounded-xl text-sm font-bold text-white" style={{background:V}}>Save Supplier</button>
          </form>
        </Modal>
      )}
    </div>
  );
}

function EvaluationPage({ data }: { data: ReturnType<typeof useData> }) {
  const { supplierMetrics } = data;
  const [selected, setSelected] = useState(0);
  const s = supplierMetrics[selected];
  const overall = Math.round((s.quality + s.delivery + s.cost + s.reliability) / 4);
  const overallRating = +(overall / 20).toFixed(1);

  const handleGenerateEvalReport = () => {
    const config: ReportExportConfig = {
      title: `Supplier Evaluation - ${s.name}`,
      headers: ["Metric", "Score"],
      rows: [
        ["Product Quality", `${s.quality}%`],
        ["Delivery Performance", `${s.delivery}%`],
        ["Cost Efficiency", `${s.cost}%`],
        ["Reliability Score", `${s.reliability}%`],
        ["Overall Score", `${overall}/100`],
        ["Rating", `${overallRating}/5`],
        ["Annual Spend", s.spend],
        ["Status", s.status],
      ],
      summary: { "Supplier": s.name, "Overall Score": `${overall}/100`, "Rating": `${overallRating}/5` },
      totalRecords: 8,
    };
    printReport(config);
    showNotification(`Evaluation report for ${s.name} sent to print`);
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Supplier Evaluation" subtitle="Comprehensive performance scoring and history tracking">
        <SecondaryBtn icon={Calendar} onClick={() => showNotification('History view coming soon')}>View History</SecondaryBtn>
        <PrimaryBtn icon={FileText} onClick={handleGenerateEvalReport}>Generate Report</PrimaryBtn>
      </PageHeader>

      {/* Selector */}
      <div className="flex gap-2 flex-wrap">
        {supplierMetrics.map((s, i) => (
          <button key={s.name} onClick={() => setSelected(i)}
            className="px-4 py-2 rounded-xl text-sm font-semibold border transition-all"
            style={{
              background: selected === i ? V : "#fff",
              color: selected === i ? "#fff" : TX,
              borderColor: selected === i ? V : BD,
              boxShadow: selected === i ? `0 4px 12px ${V30}` : undefined,
            }}>
            {s.name}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Score ring */}
        <Card className="text-center chart-card">
          <div className="flex items-center justify-center mb-4">
            <div className="relative w-32 h-32">
              <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
                <circle cx="60" cy="60" r="50" fill="none" stroke={BD} strokeWidth="10" />
                <circle cx="60" cy="60" r="50" fill="none" stroke={V} strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={`${(overall / 100) * 314} 314`}
                  className="transition-all duration-700" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-bold" style={{ color: V }}>{overall}</span>
                <span className="text-xs" style={{ color: TX2 }}>/ 100</span>
              </div>
            </div>
          </div>
          <h3 className="text-sm font-bold mb-1" style={{ color: TX }}>{s.name}</h3>
          <div className="flex justify-center mb-3"><StarRow rating={overallRating} /></div>
          <StatusBadge label={s.status} />

          <div className="mt-4 pt-4 border-t grid grid-cols-2 gap-3 text-left" style={{ borderColor: BD }}>
            {[
              { label: "On-Time Rate", val: `${s.delivery}%` },
              { label: "Defect Rate", val: `${[2.1,4.8,3.2,0.9,2.7][selected]}%` },
              { label: "Avg Lead Time", val: "4.2 days" },
              { label: "Annual Spend", val: s.spend },
            ].map((m) => (
              <div key={m.label} className="rounded-xl p-2.5" style={{ background: BG }}>
                <div className="text-[10px]" style={{ color: TX2 }}>{m.label}</div>
                <div className="text-sm font-bold mt-0.5" style={{ color: TX }}>{m.val}</div>
              </div>
            ))}
          </div>
        </Card>

        {/* Metric breakdown */}
        <Card className="lg:col-span-2 chart-card">
          <SectionHead title="Performance Breakdown" subtitle="Detailed scoring across evaluation criteria" />
          <div className="grid grid-cols-2 gap-5">
            {[
              { label: "Product Quality", value: s.quality, icon: Award, color: V },
              { label: "Delivery Performance", value: s.delivery, icon: Truck, color: INFO },
              { label: "Cost Efficiency", value: s.cost, icon: DollarSign, color: SUCCESS },
              { label: "Reliability Score", value: s.reliability, icon: ShieldCheck, color: WARNING },
            ].map((m) => (
              <div key={m.label}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <m.icon size={14} style={{ color: m.color }} />
                    <span className="text-sm font-medium" style={{ color: TX }}>{m.label}</span>
                  </div>
                  <span className="text-sm font-bold" style={{ color: m.color }}>{m.value}%</span>
                </div>
                <div className="h-2.5 rounded-full" style={{ background: BD }}>
                  <div className="h-full rounded-full transition-all duration-700 progress-animated"
                    style={{ width: `${m.value}%`, background: m.color }} />
                </div>
              </div>
            ))}
          </div>

          {/* History mini chart */}
          <div className="mt-6 pt-5 border-t" style={{ borderColor: BD }}>
            <div className="text-xs font-semibold mb-3" style={{ color: TX2 }}>Performance History (6 months)</div>
            <ResponsiveContainer width="100%" height={100}>
              <AreaChart data={[
                { m: "Feb", v: 80 }, { m: "Mar", v: 83 }, { m: "Apr", v: 85 },
                { m: "May", v: 82 }, { m: "Jun", v: 87 }, { m: "Jul", v: overall },
              ]}>
                <defs>
                  <linearGradient id="evalGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={V} stopOpacity={0.15} />
                    <stop offset="100%" stopColor={V} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="m" tick={{ fontSize: 10, fill: TX2 }} axisLine={false} tickLine={false} />
                <YAxis domain={[60, 100]} hide />
                <Tooltip contentStyle={TT_STYLE} />
                <Area type="monotone" dataKey="v" stroke={V} strokeWidth={2} fill="url(#evalGrad)" dot={false} name="Score" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
}

function PurchaseOrdersPage({ data }: { data: ReturnType<typeof useData> }) {
  const { purchaseOrders, refresh } = data;
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ order_id: "", supplier_name: "", order_date: "", expected_delivery: "", amount: "", items_count: 0, status: "Draft" });
  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try { await apiFetch('/purchase-orders', { method: 'POST', body: JSON.stringify(form) }); setShowModal(false); setForm({ order_id: "", supplier_name: "", order_date: "", expected_delivery: "", amount: "", items_count: 0, status: "Draft" }); refresh(); } catch(err: any) { alert(err.message); }
  };
  return (
    <div className="space-y-6">
      <PageHeader title="Purchase Orders" subtitle="23 open orders · $186,600 total outstanding value">
        <GhostBtn icon={Filter}>Filter</GhostBtn>
          <SecondaryBtn icon={Download} onClick={() => safeExport('Purchase Orders', 'Excel', () => ({
            title: "Purchase Orders Report",
            headers: ["Order ID", "Supplier", "Order Date", "Expected Delivery", "Amount", "Items", "Status"],
            rows: purchaseOrders.map((po: any) => [po.id, po.supplier, po.date, po.expected, po.amount, `${po.items} items`, po.status]),
            summary: { "Total Orders": String(purchaseOrders.length) },
            totalRecords: purchaseOrders.length,
          }))}>Export</SecondaryBtn>
        <PrimaryBtn icon={Plus} onClick={() => setShowModal(true)}>New Order</PrimaryBtn>
      </PageHeader>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Open Orders", value: 23, icon: ClipboardList, iconBg: VL, iconColor: V },
          { label: "In Transit", value: 8, icon: Truck, iconBg: "var(--info-bg)", iconColor: INFO },
          { label: "Confirmed", value: 11, icon: CheckCircle, iconBg: "var(--success-bg)", iconColor: SUCCESS },
          { label: "Overdue", value: 2, icon: AlertTriangle, iconBg: "var(--error-bg)", iconColor: ERROR },
        ].map((s) => (
          <Card key={s.label}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: s.iconBg }}>
                <s.icon size={18} style={{ color: s.iconColor }} />
              </div>
              <div>
                <div className="text-xl font-bold" style={{ color: TX }}><Counter value={s.value} /></div>
                <div className="text-xs" style={{ color: TX2 }}>{s.label}</div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Card p={false}>
        <div className="p-5 border-b flex flex-wrap items-center gap-3" style={{ borderColor: BD }}>
          <SearchBar placeholder="Search orders by ID, supplier…" className="flex-1 min-w-[200px] max-w-xs" />
          <select className="border rounded-xl px-3 py-2 text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500" style={{ borderColor: BD, color: TX2 }}>
            <option>All Statuses</option>
            <option>Confirmed</option>
            <option>In Transit</option>
            <option>Pending</option>
            <option>Draft</option>
          </select>
          <div className="ml-auto flex gap-2">
            <SecondaryBtn icon={Printer} size="sm" onClick={() => {
              const config: ReportExportConfig = {
                title: "Purchase Orders Report",
                headers: ["Order ID", "Supplier", "Order Date", "Expected", "Amount", "Items", "Status"],
                rows: purchaseOrders.map((po: any) => [po.id, po.supplier, po.date, po.expected, po.amount, `${po.items} items`, po.status]),
                summary: { "Total Orders": String(purchaseOrders.length) },
                totalRecords: purchaseOrders.length,
              };
              printReport(config);
            }}>PDF</SecondaryBtn>
            <SecondaryBtn icon={Download} size="sm" onClick={() => safeExport('Purchase Orders', 'Excel', () => ({
              title: "Purchase Orders Report",
              headers: ["Order ID", "Supplier", "Order Date", "Expected", "Amount", "Items", "Status"],
              rows: purchaseOrders.map((po: any) => [po.id, po.supplier, po.date, po.expected, po.amount, `${po.items} items`, po.status]),
              summary: { "Total Orders": String(purchaseOrders.length) },
              totalRecords: purchaseOrders.length,
            }))}>Excel</SecondaryBtn>
          </div>
        </div>
        <TableBase headers={["Order ID", "Supplier", "Order Date", "Expected Delivery", "Amount", "Items", "Status", ""]}>
          {purchaseOrders.map((po, i) => (
            <TableRow key={po.id} last={i === purchaseOrders.length - 1}>
              <Td mono>{po.id}</Td>
              <td className="px-5 py-3.5 text-sm font-semibold" style={{ color: TX }}>{po.supplier}</td>
              <TdSub>{po.date}</TdSub>
              <TdSub>{po.expected}</TdSub>
              <td className="px-5 py-3.5 text-sm font-bold" style={{ color: V }}>{po.amount}</td>
              <TdSub>{po.items} items</TdSub>
              <Td><StatusBadge label={po.status} /></Td>
              <td className="px-5 py-3.5">
                <div className="flex items-center gap-1">
                  <GhostBtn icon={Eye}>View</GhostBtn>
                  <button className="text-gray-400 hover:text-gray-600 transition-colors focus-visible:ring-2 focus-visible:ring-violet-500 rounded" aria-label="More options"><MoreHorizontal size={14} /></button>
                </div>
              </td>
            </TableRow>
          ))}
        </TableBase>
        <Pagination total={23} />
      </Card>
      {showModal && (
        <Modal title="New Purchase Order" onClose={() => setShowModal(false)}>
          <form onSubmit={handleAdd} className="space-y-4">
            <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Order ID</label><input required value={form.order_id} onChange={e=>setForm({...form,order_id:e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} placeholder="PO-2026-XXXX" /></div>
            <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Supplier Name</label><input required value={form.supplier_name} onChange={e=>setForm({...form,supplier_name:e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Order Date</label><input type="date" required value={form.order_date} onChange={e=>setForm({...form,order_date:e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
              <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Expected Delivery</label><input type="date" required value={form.expected_delivery} onChange={e=>setForm({...form,expected_delivery:e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Amount</label><input required value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} placeholder="$0" /></div>
              <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Items Count</label><input type="number" value={form.items_count} onChange={e=>setForm({...form,items_count:+e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
            </div>
            <button type="submit" className="btn-primary-modern w-full py-2.5 rounded-xl text-sm font-bold text-white">Create Order</button>
          </form>
        </Modal>
      )}
    </div>
  );
}

function ReportsPage({ data }: { data: ReturnType<typeof useData> }) {
  const { refresh } = data;
  const [generatingType, setGeneratingType] = useState<string | null>(null);
  const [reportResult, setReportResult] = useState<any>(null);
  const [showReportModal, setShowReportModal] = useState(false);
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [aiSummaryLoading, setAiSummaryLoading] = useState(false);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [scheduleForm, setScheduleForm] = useState({ name: '', frequency: 'Weekly', recipients: '', format: 'PDF', next_run: '' });

  const reportTypeMap: Record<string, string> = {
    "Sales Report": "sales",
    "Supplier Report": "supplier",
    "Inventory Report": "inventory",
    "KPI Report": "kpi",
    "BI Report": "bi",
    "Profit & Loss": "profit-loss",
  };

  const buildConfig = (title: string, headers: string[], rows: (string | number)[][], summary?: Record<string, string | number>): ReportExportConfig => ({
    title, headers, rows, summary, totalRecords: rows.length,
  });

  const handleGenerate = async (label: string) => {
    const type = reportTypeMap[label];
    if (!type) { showNotification('Report type not supported yet', 'error'); return; }
    setGeneratingType(label);
    const hideLoading = showLoadingOverlay(`Generating ${label}...`);
    try {
      const params: Record<string, string> = {};
      if (dateFrom) params.dateFrom = dateFrom;
      if (dateTo) params.dateTo = dateTo;
      const result = await fetchReportData(type, params);
      setReportResult({ ...result, reportLabel: label });
      setShowReportModal(true);
      setAiSummary(null);
      showNotification(`${label} generated successfully`);
    } catch (err: any) {
      showNotification(err.message || 'Failed to generate report', 'error');
    } finally {
      hideLoading();
      setGeneratingType(null);
    }
  };

  const handleDirectExport = async (label: string, format: 'pdf' | 'excel' | 'csv' | 'print') => {
    const type = reportTypeMap[label];
    if (!type) { showNotification('Report type not supported yet', 'error'); return; }
    setGeneratingType(label);
    const hideLoading = showLoadingOverlay(`Exporting ${label}...`);
    try {
      const params: Record<string, string> = {};
      if (dateFrom) params.dateFrom = dateFrom;
      if (dateTo) params.dateTo = dateTo;
      const result = await fetchReportData(type, params);
      const config = buildExportConfig(label, result);
      const fmt = format === 'excel' ? 'Excel' : format === 'pdf' ? 'PDF' : format === 'csv' ? 'CSV' : 'PDF';
      if (format === 'print') printReport(config);
      else safeExport(label, fmt as 'PDF' | 'Excel' | 'CSV', () => config);
      showNotification(`${label} exported as ${format.toUpperCase()}`);
    } catch (err: any) {
      showNotification(err.message || 'Failed to export report', 'error');
    } finally {
      hideLoading();
      setGeneratingType(null);
    }
  };

  const buildExportConfig = (label: string, result: any): ReportExportConfig => {
    const data = result?.data || result;
    switch (label) {
      case "Sales Report": {
        const trend = data?.trend || [];
        return buildConfig("Sales Report",
          ["Month", "Sales", "Revenue", "Profit"],
          trend.map((r: any) => [r.month || r.month_name || '', r.sales || 0, `$${r.revenue || 0}K`, `$${r.profit || 0}K`]),
          { "Total Revenue": `$${data?.summary?.total_revenue || 0}`, "Total Transactions": String(data?.summary?.total_transactions || 0), "Avg Order Value": `$${Number(data?.summary?.avg_order_value || 0).toFixed(2)}` }
        );
      }
      case "Supplier Report": {
        const suppliers = data?.suppliers || [];
        return buildConfig("Supplier Report",
          ["Name", "Quality", "Delivery", "Reliability", "Rating", "Status"],
          suppliers.map((s: any) => [s.name || '', s.quality_score || s.quality || 0, s.delivery_score || s.delivery || 0, s.reliability || 0, s.rating || 0, s.status || 'Active']),
          { "Total Suppliers": String(data?.summary?.total_suppliers || suppliers.length), "Avg Rating": String(Number(data?.summary?.avg_rating || 0).toFixed(1)), "Total Spend": `$${data?.summary?.total_spend || 0}` }
        );
      }
      case "Inventory Report": {
        const items = data?.items || [];
        return buildConfig("Inventory Report",
          ["SKU", "Name", "Category", "Stock", "Min", "Max", "Value", "Status"],
          items.map((i: any) => [i.sku || '', i.name || '', i.category || '', i.stock || 0, i.min_stock || i.min || 0, i.max_stock || i.max || 0, i.value || '$0', i.status || '']),
          { "Total Items": String(data?.summary?.total_items || items.length), "Total Value": `$${data?.summary?.total_value || 0}`, "Critical": String(data?.summary?.critical_count || 0), "Low Stock": String(data?.summary?.low_count || 0) }
        );
      }
      case "KPI Report": {
        const kpis = data?.kpis || [];
        return buildConfig("KPI Report",
          ["KPI", "Value", "Target", "Unit", "% of Target"],
          kpis.map((k: any) => [k.name || '', k.value || 0, k.target || 0, k.unit || '', `${k.percentage || 0}%`]),
          { "Total KPIs": String(data?.summary?.total_kpis || kpis.length), "Met Targets": String(data?.summary?.met_targets || 0), "Missed": String(data?.summary?.missed_targets || 0) }
        );
      }
      case "BI Report": {
        const insights = data?.insights || [];
        return buildConfig("Business Intelligence Report",
          ["Title", "Description", "Confidence", "Tag"],
          insights.map((i: any) => [i.title || '', i.description || i.desc || '', `${i.confidence || 0}%`, i.tag || '']),
          { "Total Insights": String(insights.length), "Forecast Months": String(data?.forecast?.length || 0) }
        );
      }
      case "Profit & Loss": {
        const monthly = data?.monthly || [];
        return buildConfig("Profit & Loss Statement",
          ["Month", "Revenue", "Sales", "Profit", "Margin"],
          monthly.map((r: any) => [`$${r.revenue || 0}K`, `$${r.sales || 0}K`, `$${r.profit || 0}K`, r.margin || '0%']),
          { "Total Revenue": `$${data?.summary?.totalRevenue || 0}K`, "Total Profit": `$${data?.summary?.totalProfit || 0}K`, "Overall Margin": data?.summary?.overallMargin || '0%' }
        );
      }
      default:
        return buildConfig(label, ["Data"], [["No data available"]]);
    }
  };

  const handleFetchAiSummary = async () => {
    if (!reportResult) return;
    setAiSummaryLoading(true);
    try {
      const result = await apiFetch<any>('/ai/insights');
      const summary = result?.executive_summary || 'AI summary is not available for this report type.';
      setAiSummary(summary);
    } catch {
      setAiSummary('Unable to generate AI summary at this time. Please try again later.');
    } finally {
      setAiSummaryLoading(false);
    }
  };

  const handleAddSchedule = async () => {
    try {
      await apiFetch('/reports/scheduled', { method: 'POST', body: JSON.stringify(scheduleForm) });
      showNotification('Schedule added successfully');
      setShowScheduleModal(false);
      setScheduleForm({ name: '', frequency: 'Weekly', recipients: '', format: 'PDF', next_run: '' });
      refresh();
    } catch (err: any) {
      showNotification(err.message || 'Failed to add schedule', 'error');
    }
  };

  const reportTypes = [
    { icon: ShoppingCart, label: "Sales Report", desc: "Monthly & quarterly sales analysis with trends", color: V, bg: VL },
    { icon: Truck, label: "Supplier Report", desc: "Vendor performance, ratings & evaluation", color: INFO, bg: "var(--info-bg)" },
    { icon: Boxes, label: "Inventory Report", desc: "Stock levels, turnover & valuation summary", color: WARNING, bg: "var(--warning-bg)" },
    { icon: Activity, label: "KPI Report", desc: "Key performance indicator summary dashboard", color: SUCCESS, bg: "var(--success-bg)" },
    { icon: Brain, label: "BI Report", desc: "AI-driven forecasts & business intelligence", color: "var(--accent)", bg: "var(--primary-lighter)" },
    { icon: DollarSign, label: "Profit & Loss", desc: "P&L statement with category breakdowns", color: ERROR, bg: "var(--error-bg)" },
  ];

  const reportResultConfig = reportResult ? buildExportConfig(reportResult.reportLabel || '', reportResult) : null;

  return (
    <div className="space-y-6">
      <PageHeader title="Reports & Exports" subtitle="Generate, schedule, and export automated business reports">
        <div className="flex items-center gap-2">
          <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)}
            className="border rounded-xl px-3 py-1.5 text-xs focus:outline-none" style={{ borderColor: BD, color: TX }} aria-label="Date from" />
          <span className="text-xs" style={{ color: TX2 }}>to</span>
          <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)}
            className="border rounded-xl px-3 py-1.5 text-xs focus:outline-none" style={{ borderColor: BD, color: TX }} aria-label="Date to" />
        </div>
        <SecondaryBtn icon={Clock} onClick={() => setShowScheduleModal(true)}>Schedule Report</SecondaryBtn>
      </PageHeader>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 stagger-children">
        {reportTypes.map((r) => (
          <Card key={r.label} className="hover:shadow-md transition-shadow duration-200 cursor-pointer">
            <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-4" style={{ background: r.bg }}>
              <r.icon size={20} style={{ color: r.color }} />
            </div>
            <div className="text-sm font-bold mb-1" style={{ color: TX }}>{r.label}</div>
            <div className="text-xs mb-4 leading-relaxed" style={{ color: TX2 }}>{r.desc}</div>
            <div className="flex gap-2 flex-wrap">
              <PrimaryBtn icon={generatingType === r.label ? undefined : Printer} size="sm"
                onClick={() => handleGenerate(r.label)}>
                {generatingType === r.label ? <><div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Generating...</> : 'Generate'}
              </PrimaryBtn>
              <SecondaryBtn icon={FileText} size="sm"
                onClick={() => handleDirectExport(r.label, 'pdf')}>PDF</SecondaryBtn>
              <SecondaryBtn icon={Download} size="sm"
                onClick={() => handleDirectExport(r.label, 'excel')}>Excel</SecondaryBtn>
            </div>
          </Card>
        ))}
      </div>

      <Card>
        <SectionHead title="Scheduled Reports" subtitle="Automated report delivery via email and cloud">
          <PrimaryBtn icon={Plus} size="sm" onClick={() => setShowScheduleModal(true)}>Add Schedule</PrimaryBtn>
        </SectionHead>
        <div className="space-y-3">
          {(data.scheduledReports.length ? data.scheduledReports : [
            { name: "Weekly Sales Summary", frequency: "Every Monday · 08:00 UTC", recipients: "team@company.com", format: "PDF + Excel", next_run: "Jul 14, 2026" },
            { name: "Monthly KPI Dashboard", frequency: "1st of month · 07:00 UTC", recipients: "management@company.com", format: "PDF", next_run: "Aug 1, 2026" },
            { name: "Supplier Performance", frequency: "Every Friday · 17:00 UTC", recipients: "procurement@company.com", format: "Excel", next_run: "Jul 11, 2026" },
            { name: "Low Stock Alert", frequency: "Daily · 09:00 UTC", recipients: "warehouse@company.com", format: "Email", next_run: "Jul 10, 2026" },
          ]).map((s: any) => (
            <div key={s.name} className="flex flex-wrap items-center gap-3 md:gap-4 rounded-xl p-4 border" style={{ borderColor: BD }}>
              <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: VL }}>
                <Calendar size={15} style={{ color: V }} />
              </div>
              <div className="flex-1 min-w-[200px]">
                <div className="text-sm font-semibold" style={{ color: TX }}>{s.name}</div>
                <div className="text-xs mt-0.5" style={{ color: TX2 }}>{s.frequency} · To: {s.recipients}</div>
              </div>
              <StatusBadge label="Active" />
              <div className="text-xs font-medium" style={{ color: TX2 }}>Next: {s.next_run}</div>
              <SecondaryBtn icon={Mail} size="sm" onClick={() => showNotification('Test email sent successfully')}>Test Send</SecondaryBtn>
              <button className="text-gray-400 hover:text-gray-600 transition-colors" aria-label="More options"><MoreHorizontal size={14} /></button>
            </div>
          ))}
        </div>
      </Card>

      {showReportModal && reportResult && (
        <Modal title={`${reportResult.reportLabel || 'Report'} Results`} onClose={() => { setShowReportModal(false); setAiSummary(null); }}>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="text-xs" style={{ color: TX2 }}>Generated: {new Date(reportResult.generated_at).toLocaleString()}</div>
              <div className="flex gap-1.5 flex-wrap">
                <SecondaryBtn icon={Brain} size="sm" onClick={handleFetchAiSummary}>
                  {aiSummaryLoading ? 'Analyzing...' : 'AI Summary'}
                </SecondaryBtn>
                <SecondaryBtn icon={Printer} size="sm" onClick={() => { if (reportResultConfig) printReport(reportResultConfig); }}>Print</SecondaryBtn>
                <SecondaryBtn icon={FileText} size="sm" onClick={() => safeExport('Report', 'PDF', () => reportResultConfig!)}>PDF</SecondaryBtn>
                <SecondaryBtn icon={Download} size="sm" onClick={() => safeExport('Report', 'Excel', () => reportResultConfig!)}>Excel</SecondaryBtn>
                <SecondaryBtn icon={Download} size="sm" onClick={() => safeExport('Report', 'CSV', () => reportResultConfig!)}>CSV</SecondaryBtn>
              </div>
            </div>

            {aiSummaryLoading && (
              <div className="p-4 rounded-xl" style={{ background: VL }}>
                <div className="flex items-center gap-2 mb-2">
                  <Brain size={14} className="animate-pulse" style={{ color: V }} />
                  <span className="text-xs font-semibold" style={{ color: V }}>Grok is analyzing this report...</span>
                </div>
                <div className="space-y-2">
                  {[1, 2, 3].map(i => <div key={i} className="h-3 rounded-lg animate-pulse" style={{ background: BD, width: `${100 - i * 15}%` }} />)}
                </div>
              </div>
            )}

            {aiSummary && !aiSummaryLoading && (
              <div className="p-4 rounded-xl" style={{ background: "var(--primary-lighter)", border: "1px solid var(--primary-border-light)" }}>
                <div className="flex items-center gap-2 mb-2">
                  <Brain size={14} style={{ color: V }} />
                  <span className="text-xs font-bold" style={{ color: V }}>AI Executive Summary</span>
                </div>
                <p className="text-xs leading-relaxed" style={{ color: TX2 }}>{aiSummary}</p>
              </div>
            )}

            <div className="overflow-x-auto max-h-[400px] overflow-y-auto rounded-xl border" style={{ borderColor: BD }}>
              <table className="w-full text-xs min-w-[500px]">
                <thead>
                  <tr style={{ background: "var(--surface)", borderBottom: `2px solid ${BD}` }}>
                    {reportResultConfig?.headers.map((h: string) => (
                      <th key={h} className="text-left px-4 py-2.5 font-bold uppercase" style={{ color: TX2 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {reportResultConfig?.rows.map((row: (string | number)[], i: number) => (
                    <tr key={i} style={{ borderBottom: `1px solid ${BD}` }}>
                      {row.map((cell: string | number, j: number) => (
                        <td key={j} className="px-4 py-2" style={{ color: TX }}>{cell}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between text-xs" style={{ color: TX2 }}>
              <span>Total Records: {reportResultConfig?.totalRecords || 0}</span>
              <div className="flex gap-1.5">
                <button onClick={() => printReport(reportResultConfig!)}
                  className="px-3 py-1.5 rounded-lg font-semibold text-white text-xs"
                  style={{ background: V }}>Print Report</button>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {showScheduleModal && (
        <Modal title="Add Scheduled Report" onClose={() => setShowScheduleModal(false)}>
          <form onSubmit={(e) => { e.preventDefault(); handleAddSchedule(); }} className="space-y-4">
            <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Report Name</label><input required value={scheduleForm.name} onChange={e=>setScheduleForm({...scheduleForm,name:e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} placeholder="e.g. Weekly Sales Summary" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Frequency</label>
                <select value={scheduleForm.frequency} onChange={e=>setScheduleForm({...scheduleForm,frequency:e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}}>
                  <option>Daily</option><option>Weekly</option><option>Monthly</option>
                </select>
              </div>
              <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Format</label>
                <select value={scheduleForm.format} onChange={e=>setScheduleForm({...scheduleForm,format:e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}}>
                  <option>PDF</option><option>Excel</option><option>CSV</option><option>PDF + Excel</option>
                </select>
              </div>
            </div>
            <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Recipients</label><input type="email" required value={scheduleForm.recipients} onChange={e=>setScheduleForm({...scheduleForm,recipients:e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} placeholder="team@company.com" /></div>
            <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Next Run Date</label><input type="date" required value={scheduleForm.next_run} onChange={e=>setScheduleForm({...scheduleForm,next_run:e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
            <button type="submit" className="btn-primary-modern w-full py-2.5 rounded-xl text-sm font-bold text-white">Create Schedule</button>
          </form>
        </Modal>
      )}
    </div>
  );
}

function KpiPage({ data }: { data: ReturnType<typeof useData> }) {
  const { kpis, salesTrendData, aiInsights, aiLoading, aiError, fetchAiInsights } = data;
  return (
    <div className="space-y-6">
      <PageHeader title="KPI Monitoring" subtitle="Real-time key performance indicator tracking against targets">
        <div className="flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-full"
          style={{ background: "var(--success-bg)", color: SUCCESS }}>
          <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: SUCCESS }} />
          Live · Refresh every 60s
        </div>
        <SecondaryBtn icon={Download} onClick={() => safeExport('KPI Report', 'Excel', () => ({
          title: "KPI Report",
          headers: ["KPI Name", "Value", "Target", "Unit", "% of Target"],
          rows: kpis.map((k: any) => [k.name, k.value, k.target, k.unit, `${Math.min((k.value / k.target) * 100, 100).toFixed(0)}%`]),
          summary: {
            "Total KPIs": String(kpis.length),
            "Met Targets": String(kpis.filter((k: any) => k.value >= k.target).length),
            "Missed Targets": String(kpis.filter((k: any) => k.value < k.target).length),
          },
          totalRecords: kpis.length,
        }))}>Export</SecondaryBtn>
      </PageHeader>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {kpis.map((k) => {
          const pct = Math.min((k.value / k.target) * 100, 100);
          return (
            <Card key={k.name}>
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-semibold" style={{ color: TX }}>{k.name}</span>
                <span className="text-xs font-bold px-2 py-1 rounded-full"
                  style={{ background: pct >= 95 ? "var(--success-bg)" : pct >= 85 ? VL : "var(--warning-bg)", color: pct >= 95 ? SUCCESS : pct >= 85 ? V : WARNING }}>
                  {pct.toFixed(0)}% of target
                </span>
              </div>
              <div className="flex items-end gap-3 mb-3">
                <span className="text-3xl font-bold" style={{ color: k.color }}>{k.value}{k.unit}</span>
                <span className="text-sm mb-0.5" style={{ color: TX2 }}>/ {k.target}{k.unit} target</span>
              </div>
              <div className="h-2.5 rounded-full" style={{ background: BD }}>
                <div className="h-full rounded-full transition-all duration-1000 progress-animated" style={{ width: `${pct}%`, background: k.color }} />
              </div>
            </Card>
          );
        })}
      </div>

      <Card p={false} className="chart-card">
        <div className="p-6 pb-0">
          <SectionHead title="Profit Analysis" subtitle="Net profit vs sales — last 6 months" />
        </div>
        <div className="px-6 pb-6">
          <ResponsiveContainer width="100%" height={240}>
            <ComposedChart data={salesTrendData.slice(-6)}>
              <CartesianGrid strokeDasharray="3 3" stroke={BD} vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: TX2, fontFamily: "Inter" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: TX2, fontFamily: "Inter" }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}K`} />
              <Tooltip contentStyle={TT_STYLE} formatter={(v: number) => [`$${v}K`, ""]} />
              <Bar dataKey="profit" fill={V} radius={[6, 6, 0, 0]} name="Net Profit" barSize={36} />
              <Line type="monotone" dataKey="sales" stroke={SUCCESS} strokeWidth={2} dot={false} name="Sales" strokeDasharray="5 3" />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* AI KPI Insights Section */}
      {aiLoading ? (
        <Card>
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: VL }}>
              <Brain size={18} className="animate-pulse" style={{ color: V }} />
            </div>
            <div>
              <span className="text-sm font-bold" style={{ color: TX }}>Grok is analyzing your KPI data...</span>
              <p className="text-xs" style={{ color: TX2 }}>Evaluating sales growth, inventory, products, and performance patterns</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 mb-4">
            {[1, 2].map((i) => (
              <div key={i} className="h-16 rounded-xl animate-pulse" style={{ background: BD }} />
            ))}
          </div>
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-4 rounded-lg animate-pulse" style={{ background: BD, width: `${100 - i * 12}%` }} />
            ))}
          </div>
        </Card>
      ) : aiError ? (
        <Card>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "var(--error-bg)" }}>
              <AlertTriangle size={18} style={{ color: ERROR }} />
            </div>
            <div className="flex-1">
              <span className="text-sm font-bold" style={{ color: TX }}>AI Insights Unavailable</span>
              <p className="text-xs" style={{ color: TX2 }}>{aiError}</p>
            </div>
            <SecondaryBtn icon={RefreshCw} size="sm" onClick={() => fetchAiInsights(true)}>Retry</SecondaryBtn>
          </div>
        </Card>
      ) : aiInsights ? (
        <div className="space-y-5 animate-fade-in-up">
          {/* AI Summary Panel */}
          <Card>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: VL }}>
                <Brain size={18} style={{ color: V }} />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold" style={{ color: TX }}>AI Executive Summary</span>
                  {aiInsights.confidence_score && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ background: VL, color: V }}>
                      {aiInsights.confidence_score}% confidence
                    </span>
                  )}
                </div>
                <p className="text-[10px] mt-0.5" style={{ color: TX2 }}>Powered by Grok · {aiInsights.generated_at ? new Date(aiInsights.generated_at).toLocaleString() : ''}</p>
              </div>
              <SecondaryBtn icon={RefreshCw} size="sm" onClick={() => fetchAiInsights(true)}>Refresh</SecondaryBtn>
            </div>
            <p className="text-sm leading-relaxed" style={{ color: TX2 }}>{aiInsights.executive_summary}</p>
          </Card>

          {/* KPI Interpretation */}
          {aiInsights.kpi_interpretation && (
            <Card>
              <SectionHead title="KPI Performance" subtitle="Targets met vs missed" />
              <p className="text-xs leading-relaxed mb-4" style={{ color: TX2 }}>{aiInsights.kpi_interpretation.summary}</p>
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="p-3 rounded-xl" style={{ background: "var(--success-bg)" }}>
                  <span className="text-xl font-bold" style={{ color: SUCCESS }}>{aiInsights.kpi_interpretation.met_targets}</span>
                  <span className="text-xs block mt-0.5" style={{ color: SUCCESS }}>Targets Met</span>
                </div>
                <div className="p-3 rounded-xl" style={{ background: aiInsights.kpi_interpretation.missed_targets > 0 ? "var(--error-bg)" : "var(--success-bg)" }}>
                  <span className="text-xl font-bold" style={{ color: aiInsights.kpi_interpretation.missed_targets > 0 ? ERROR : SUCCESS }}>{aiInsights.kpi_interpretation.missed_targets}</span>
                  <span className="text-xs block mt-0.5" style={{ color: aiInsights.kpi_interpretation.missed_targets > 0 ? ERROR : SUCCESS }}>Targets Missed</span>
                </div>
              </div>
              {aiInsights.kpi_interpretation.recommendations?.length > 0 && (
                <div>
                  <span className="text-xs font-bold mb-2 block" style={{ color: TX }}>KPI Recommendations</span>
                  <ul className="space-y-2">
                    {aiInsights.kpi_interpretation.recommendations.map((rec: string, i: number) => (
                      <li key={i} className="flex items-start gap-2 text-xs leading-relaxed" style={{ color: TX2 }}>
                        <Zap size={12} className="shrink-0 mt-0.5" style={{ color: V }} />
                        {rec}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </Card>
          )}

          {/* Sales Growth + Unusual Patterns */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {aiInsights.sales_trend_analysis && (
              <Card>
                <SectionHead title="Sales Growth Analysis" subtitle="Month-over-month trends and patterns" />
                <p className="text-xs leading-relaxed mb-3" style={{ color: TX2 }}>{aiInsights.sales_trend_analysis.summary}</p>
                <div className="grid grid-cols-2 gap-2 mb-3">
                  <div className="p-2.5 rounded-xl" style={{ background: "var(--success-bg)" }}>
                    <span className="text-[10px] font-bold block" style={{ color: SUCCESS }}>Best Month</span>
                    <span className="text-xs font-semibold" style={{ color: TX }}>{aiInsights.sales_trend_analysis.peak_month}</span>
                  </div>
                  <div className="p-2.5 rounded-xl" style={{ background: "var(--error-bg)" }}>
                    <span className="text-[10px] font-bold block" style={{ color: ERROR }}>Weakest Month</span>
                    <span className="text-xs font-semibold" style={{ color: TX }}>{aiInsights.sales_trend_analysis.weakest_month}</span>
                  </div>
                </div>
                {aiInsights.sales_trend_analysis.growth_rate && (
                  <p className="text-[11px] mb-2" style={{ color: TX2 }}><span className="font-semibold">Growth Rate:</span> {aiInsights.sales_trend_analysis.growth_rate}</p>
                )}
                {aiInsights.sales_trend_analysis.pattern && (
                  <p className="text-[11px]" style={{ color: TX2 }}><span className="font-semibold">Pattern:</span> {aiInsights.sales_trend_analysis.pattern}</p>
                )}
              </Card>
            )}

            {aiInsights.unusual_patterns && (
              <Card>
                <SectionHead title="Unusual Sales Patterns" subtitle="Anomalies detected in transaction data" />
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full" style={{
                    background: aiInsights.unusual_patterns.detected ? "var(--warning-bg)" : "var(--success-bg)",
                    color: aiInsights.unusual_patterns.detected ? WARNING : SUCCESS
                  }}>
                    {aiInsights.unusual_patterns.detected ? 'Anomalies Detected' : 'No Anomalies'}
                  </span>
                </div>
                {aiInsights.unusual_patterns.patterns?.length > 0 && (
                  <div className="space-y-2 mb-3">
                    {aiInsights.unusual_patterns.patterns.map((p: string, i: number) => (
                      <div key={i} className="flex items-start gap-2 p-2 rounded-lg" style={{ background: "var(--warning-bg)" }}>
                        <AlertTriangle size={11} className="shrink-0 mt-0.5" style={{ color: WARNING }} />
                        <span className="text-[11px]" style={{ color: TX2 }}>{p}</span>
                      </div>
                    ))}
                  </div>
                )}
                {aiInsights.unusual_patterns.possible_causes?.length > 0 && (
                  <div>
                    <span className="text-[10px] font-bold mb-1.5 block" style={{ color: TX }}>Possible Causes</span>
                    <ul className="space-y-1.5">
                      {aiInsights.unusual_patterns.possible_causes.map((c: string, i: number) => (
                        <li key={i} className="flex items-start gap-1.5 text-[11px]" style={{ color: TX2 }}>
                          <Info size={10} className="shrink-0 mt-0.5" style={{ color: INFO }} />
                          {c}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </Card>
            )}
          </div>

          {/* Top Products + Underperformers */}
          {aiInsights.product_performance && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <SectionHead title="Top Performing Products" subtitle="AI-identified best sellers" />
                {aiInsights.product_performance.best_sellers?.length > 0 && (
                  <div className="space-y-2 mb-3">
                    {aiInsights.product_performance.best_sellers.map((p: string, i: number) => (
                      <div key={i} className="flex items-center gap-2 p-2 rounded-lg" style={{ background: "var(--success-bg)" }}>
                        <div className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold" style={{ background: SUCCESS, color: '#fff' }}>{i + 1}</div>
                        <span className="text-[11px] font-medium" style={{ color: TX }}>{p}</span>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
              <Card>
                <SectionHead title="Underperforming Products" subtitle="Products needing attention" />
                {aiInsights.product_performance.underperforming?.length > 0 ? (
                  <div className="space-y-2">
                    {aiInsights.product_performance.underperforming.map((p: string, i: number) => (
                      <div key={i} className="flex items-center gap-2 p-2 rounded-lg" style={{ background: "var(--error-bg)" }}>
                        <TrendingDown size={11} style={{ color: ERROR }} />
                        <span className="text-[11px]" style={{ color: TX2 }}>{p}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs" style={{ color: TX2 }}>No underperformers detected</p>
                )}
              </Card>
            </div>
          )}

          {/* Low Inventory + Restock */}
          {aiInsights.inventory_health && (
            <Card>
              <SectionHead title="Inventory & Restock Recommendations" subtitle="Stock alerts and restocking priorities" />
              <div className="flex items-center gap-2 mb-3">
                <span className="text-xs font-bold px-2.5 py-1 rounded-full" style={{
                  background: aiInsights.inventory_health.status === 'healthy' ? "var(--success-bg)" : aiInsights.inventory_health.status === 'warning' ? "var(--warning-bg)" : "var(--error-bg)",
                  color: aiInsights.inventory_health.status === 'healthy' ? SUCCESS : aiInsights.inventory_health.status === 'warning' ? WARNING : ERROR
                }}>
                  {aiInsights.inventory_health.status?.toUpperCase()} — {aiInsights.inventory_health.low_stock_count} low stock
                </span>
              </div>
              {aiInsights.inventory_health.critical_items?.length > 0 && (
                <div className="mb-3">
                  <span className="text-[10px] font-bold mb-1.5 block" style={{ color: ERROR }}>Critical Items</span>
                  <div className="flex flex-wrap gap-1.5">
                    {aiInsights.inventory_health.critical_items.map((item: string, i: number) => (
                      <span key={i} className="text-[10px] font-semibold px-2 py-1 rounded-lg" style={{ background: "var(--error-bg)", color: ERROR }}>{item}</span>
                    ))}
                  </div>
                </div>
              )}
              {aiInsights.inventory_health.restock_recommendations?.length > 0 && (
                <div>
                  <span className="text-[10px] font-bold mb-1.5 block" style={{ color: V }}>Restock Recommendations</span>
                  <ul className="space-y-2">
                    {aiInsights.inventory_health.restock_recommendations.map((r: string, i: number) => (
                      <li key={i} className="flex items-start gap-2 text-[11px] leading-relaxed" style={{ color: TX2 }}>
                        <PackageOpen size={11} className="shrink-0 mt-0.5" style={{ color: V }} />
                        {r}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </Card>
          )}
        </div>
      ) : null}
    </div>
  );
}

function BiPage({ data }: { data: ReturnType<typeof useData> }) {
  const { biInsights, salesTrendData, aiInsights, aiLoading, aiError, fetchAiInsights } = data;
  return (
    <div className="space-y-6">
      <PageHeader title="Business Intelligence" subtitle="AI-powered insights, demand forecasting, and strategic recommendations">
        <div className="flex items-center gap-2 text-xs font-bold px-3 py-1.5 rounded-full border"
          style={{ background: VL, color: V, borderColor: "var(--primary-border)" }}>
          <Brain size={12} />
          AI Engine Active
        </div>
        <SecondaryBtn icon={RefreshCw} onClick={() => fetchAiInsights(true)}>Refresh Insights</SecondaryBtn>
      </PageHeader>

      {/* Forecast chart */}
      <Card p={false} className="chart-card">
        <div className="p-6 pb-0">
          <SectionHead title="Revenue Forecasting" subtitle="12-month forward projection with 87% confidence interval">
            <span className="text-xs font-bold px-2.5 py-1 rounded-full" style={{ background: VL, color: V }}>87% Confidence</span>
          </SectionHead>
        </div>
        <div className="px-6 pb-6">
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={[
              ...salesTrendData.slice(6).map((d) => ({ month: d.month, actual: d.revenue, forecast: undefined as number | undefined })),
              { month: "Jan '27", actual: undefined, forecast: 598 },
              { month: "Feb '27", actual: undefined, forecast: 631 },
              { month: "Mar '27", actual: undefined, forecast: 618 },
              { month: "Apr '27", actual: undefined, forecast: 672 },
              { month: "May '27", actual: undefined, forecast: 714 },
              { month: "Jun '27", actual: undefined, forecast: 698 },
            ]}>
              <defs>
                <linearGradient id="actGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={V} stopOpacity={0.15} /><stop offset="100%" stopColor={V} stopOpacity={0} />
                </linearGradient>
                <linearGradient id="fctGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={SUCCESS} stopOpacity={0.15} /><stop offset="100%" stopColor={SUCCESS} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={BD} vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 10, fill: TX2, fontFamily: "Inter" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: TX2 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}K`} />
              <Tooltip contentStyle={TT_STYLE} formatter={(v: number) => v ? [`$${v}K`, ""] : [""]} />
              <Area type="monotone" dataKey="actual" stroke={V} strokeWidth={2.5} fill="url(#actGrad)" dot={false} name="Actual" connectNulls />
              <Area type="monotone" dataKey="forecast" stroke={SUCCESS} strokeWidth={2} strokeDasharray="6 3" fill="url(#fctGrad)" dot={false} name="Forecast" connectNulls />
            </AreaChart>
          </ResponsiveContainer>
          <div className="flex items-center gap-5 mt-2">
            {[{ c: V, l: "Actual Revenue" }, { c: SUCCESS, l: "AI Forecast", d: true }].map((i) => (
              <div key={i.l} className="flex items-center gap-1.5 text-xs" style={{ color: TX2 }}>
                <div className="h-0.5 w-5 rounded" style={{ background: i.d ? "transparent" : i.c, borderTop: i.d ? `2px dashed ${i.c}` : undefined }} />
                {i.l}
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* DB Insight Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 stagger-children">
        {biInsights.map((ins) => (
          <Card key={ins.title} className="hover:shadow-md transition-shadow duration-200">
            <div className="flex items-start gap-3 mb-3">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: ins.bg }}>
                <ins.icon size={16} style={{ color: ins.color }} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-xs font-bold" style={{ color: TX }}>{ins.title}</span>
                </div>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full" style={{ background: ins.bg, color: ins.color }}>{ins.tag}</span>
              </div>
            </div>
            <p className="text-xs leading-relaxed mb-4" style={{ color: TX2 }}>{ins.desc}</p>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="h-1.5 w-20 rounded-full" style={{ background: BD }}>
                  <div className="h-full rounded-full" style={{ width: `${ins.confidence}%`, background: ins.color }} />
                </div>
                <span className="text-[10px]" style={{ color: TX2 }}>{ins.confidence}% confidence</span>
              </div>
              <GhostBtn icon={ArrowUpRight}>View</GhostBtn>
            </div>
          </Card>
        ))}
      </div>

      {/* ═══ AI-POWERED DEEP ANALYSIS ═══ */}
      {aiLoading ? (
        <Card>
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: VL }}>
              <Brain size={18} className="animate-pulse" style={{ color: V }} />
            </div>
            <div>
              <span className="text-sm font-bold" style={{ color: TX }}>Grok is analyzing your entire business...</span>
              <p className="text-xs" style={{ color: TX2 }}>Evaluating sales, inventory, suppliers, revenue, and performance patterns — this may take up to 60s</p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3 mb-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-14 rounded-xl animate-pulse" style={{ background: BD }} />
            ))}
          </div>
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-4 rounded-lg animate-pulse" style={{ background: BD, width: `${100 - i * 8}%` }} />
            ))}
          </div>
        </Card>
      ) : aiError ? (
        <Card>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "var(--error-bg)" }}>
              <AlertTriangle size={18} style={{ color: ERROR }} />
            </div>
            <div className="flex-1">
              <span className="text-sm font-bold" style={{ color: TX }}>AI Insights Unavailable</span>
              <p className="text-xs" style={{ color: TX2 }}>{aiError}</p>
            </div>
            <SecondaryBtn icon={RefreshCw} size="sm" onClick={() => fetchAiInsights(true)}>Retry</SecondaryBtn>
          </div>
        </Card>
      ) : aiInsights ? (
        <div className="space-y-6 animate-fade-in-up">

          {/* ── AI Summary Panel ── */}
          {aiInsights.executive_summary && (
            <Card>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: VL }}>
                  <Brain size={18} style={{ color: V }} />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold" style={{ color: TX }}>AI Executive Summary</span>
                    {aiInsights.confidence_score && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ background: VL, color: V }}>
                        {aiInsights.confidence_score}% confidence
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] mt-0.5" style={{ color: TX2 }}>Powered by Grok · {aiInsights.generated_at ? new Date(aiInsights.generated_at).toLocaleString() : ''}</p>
                </div>
              </div>
              <p className="text-sm leading-relaxed" style={{ color: TX2 }}>{aiInsights.executive_summary}</p>
            </Card>
          )}

          {/* ── Sales Trend Analysis + Revenue Insights ── */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {aiInsights.sales_trend_analysis && (
              <Card>
                <SectionHead title="Sales Trend Analysis" subtitle="Growth, patterns, and trajectory" />
                <p className="text-xs leading-relaxed mb-3" style={{ color: TX2 }}>{aiInsights.sales_trend_analysis.summary}</p>
                <div className="grid grid-cols-2 gap-2 mb-3">
                  <div className="p-2.5 rounded-xl" style={{ background: "var(--success-bg)" }}>
                    <span className="text-[10px] font-bold block" style={{ color: SUCCESS }}>Peak Month</span>
                    <span className="text-xs font-semibold" style={{ color: TX }}>{aiInsights.sales_trend_analysis.peak_month}</span>
                  </div>
                  <div className="p-2.5 rounded-xl" style={{ background: "var(--error-bg)" }}>
                    <span className="text-[10px] font-bold block" style={{ color: ERROR }}>Weakest Month</span>
                    <span className="text-xs font-semibold" style={{ color: TX }}>{aiInsights.sales_trend_analysis.weakest_month}</span>
                  </div>
                </div>
                {aiInsights.sales_trend_analysis.growth_rate && (
                  <p className="text-[11px] mb-1" style={{ color: TX2 }}><span className="font-semibold">Growth Rate:</span> {aiInsights.sales_trend_analysis.growth_rate}</p>
                )}
                {aiInsights.sales_trend_analysis.pattern && (
                  <p className="text-[11px]" style={{ color: TX2 }}><span className="font-semibold">Pattern:</span> {aiInsights.sales_trend_analysis.pattern}</p>
                )}
              </Card>
            )}

            {aiInsights.revenue_insights && (
              <Card>
                <SectionHead title="Revenue Insights" subtitle="Financial performance overview" />
                <div className="grid grid-cols-3 gap-2 mb-3">
                  <div className="p-2.5 rounded-xl text-center" style={{ background: VL }}>
                    <span className="text-lg font-bold block" style={{ color: V }}>${aiInsights.revenue_insights.total_revenue?.toLocaleString() ?? '—'}</span>
                    <span className="text-[10px]" style={{ color: TX2 }}>Total Revenue</span>
                  </div>
                  <div className="p-2.5 rounded-xl text-center" style={{ background: "var(--success-bg)" }}>
                    <span className="text-lg font-bold block" style={{ color: SUCCESS }}>{aiInsights.revenue_insights.total_transactions?.toLocaleString() ?? '—'}</span>
                    <span className="text-[10px]" style={{ color: TX2 }}>Transactions</span>
                  </div>
                  <div className="p-2.5 rounded-xl text-center" style={{ background: "var(--info-bg)" }}>
                    <span className="text-lg font-bold block" style={{ color: INFO }}>${aiInsights.revenue_insights.avg_order_value?.toFixed(0) ?? '—'}</span>
                    <span className="text-[10px]" style={{ color: TX2 }}>Avg Order</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-sm font-bold" style={{ color: aiInsights.revenue_insights.trend === 'up' ? SUCCESS : aiInsights.revenue_insights.trend === 'down' ? ERROR : WARNING }}>
                    {aiInsights.revenue_insights.trend === 'up' ? '↑' : aiInsights.revenue_insights.trend === 'down' ? '↓' : '→'} Trending {aiInsights.revenue_insights.trend}
                  </span>
                </div>
                <p className="text-[11px] leading-relaxed mb-1" style={{ color: TX2 }}>{aiInsights.revenue_insights.trend_detail}</p>
                {aiInsights.revenue_insights.forecast_outlook && (
                  <p className="text-[11px] leading-relaxed" style={{ color: TX2 }}><span className="font-semibold">Outlook:</span> {aiInsights.revenue_insights.forecast_outlook}</p>
                )}
              </Card>
            )}
          </div>

          {/* ── Monthly Business Performance ── */}
          {aiInsights.monthly_performance && (
            <Card>
              <SectionHead title="Monthly Business Performance" subtitle="Month-by-month analysis" />
              <div className="grid grid-cols-3 gap-3 mb-4">
                <div className="p-3 rounded-xl" style={{ background: "var(--success-bg)" }}>
                  <span className="text-[10px] font-bold block mb-1" style={{ color: SUCCESS }}>Best Month</span>
                  <span className="text-xs font-semibold" style={{ color: TX }}>{aiInsights.monthly_performance.best_month}</span>
                </div>
                <div className="p-3 rounded-xl" style={{ background: "var(--error-bg)" }}>
                  <span className="text-[10px] font-bold block mb-1" style={{ color: ERROR }}>Worst Month</span>
                  <span className="text-xs font-semibold" style={{ color: TX }}>{aiInsights.monthly_performance.worst_month}</span>
                </div>
                <div className="p-3 rounded-xl" style={{ background: VL }}>
                  <span className="text-[10px] font-bold block mb-1" style={{ color: V }}>Avg Monthly</span>
                  <span className="text-xs font-semibold" style={{ color: TX }}>${aiInsights.monthly_performance.average_monthly_revenue?.toLocaleString() ?? '—'}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 mb-3">
                <span className="text-[10px] font-bold px-2.5 py-1 rounded-full" style={{
                  background: aiInsights.monthly_performance.consistency === 'consistent' ? "var(--success-bg)" : aiInsights.monthly_performance.consistency === 'improving' ? "var(--info-bg)" : aiInsights.monthly_performance.consistency === 'declining' ? "var(--error-bg)" : "var(--warning-bg)",
                  color: aiInsights.monthly_performance.consistency === 'consistent' ? SUCCESS : aiInsights.monthly_performance.consistency === 'improving' ? INFO : aiInsights.monthly_performance.consistency === 'declining' ? ERROR : WARNING
                }}>
                  {aiInsights.monthly_performance.consistency?.toUpperCase()}
                </span>
              </div>
              <p className="text-xs leading-relaxed" style={{ color: TX2 }}>{aiInsights.monthly_performance.summary}</p>
            </Card>
          )}

          {/* ── Supplier Performance Analysis ── */}
          {aiInsights.supplier_performance_analysis && (
            <Card>
              <SectionHead title="Supplier Performance Analysis" subtitle="Vendor health and spending insights" />
              <div className="flex items-center gap-2 mb-3">
                <span className="text-xs font-bold px-2.5 py-1 rounded-full" style={{
                  background: aiInsights.supplier_performance_analysis.overall_health === 'good' ? "var(--success-bg)" : aiInsights.supplier_performance_analysis.overall_health === 'needs_improvement' ? "var(--warning-bg)" : "var(--error-bg)",
                  color: aiInsights.supplier_performance_analysis.overall_health === 'good' ? SUCCESS : aiInsights.supplier_performance_analysis.overall_health === 'needs_improvement' ? WARNING : ERROR
                }}>
                  {aiInsights.supplier_performance_analysis.overall_health?.replace('_', ' ')?.toUpperCase()}
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                {aiInsights.supplier_performance_analysis.top_performers?.length > 0 && (
                  <div>
                    <span className="text-[10px] font-bold mb-1.5 block" style={{ color: SUCCESS }}>Top Performers</span>
                    <ul className="space-y-1.5">
                      {aiInsights.supplier_performance_analysis.top_performers.map((s: string, i: number) => (
                        <li key={i} className="flex items-start gap-1.5 text-[11px]" style={{ color: TX2 }}>
                          <Star size={10} className="shrink-0 mt-0.5 fill-amber-400" style={{ color: 'var(--warning)' }} />
                          {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {aiInsights.supplier_performance_analysis.needs_attention?.length > 0 && (
                  <div>
                    <span className="text-[10px] font-bold mb-1.5 block" style={{ color: WARNING }}>Needs Attention</span>
                    <ul className="space-y-1.5">
                      {aiInsights.supplier_performance_analysis.needs_attention.map((s: string, i: number) => (
                        <li key={i} className="flex items-start gap-1.5 text-[11px]" style={{ color: TX2 }}>
                          <AlertTriangle size={10} className="shrink-0 mt-0.5" style={{ color: WARNING }} />
                          {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
              {aiInsights.supplier_performance_analysis.spending_insight && (
                <p className="text-[11px] leading-relaxed mb-2" style={{ color: TX2 }}><span className="font-semibold">Spending:</span> {aiInsights.supplier_performance_analysis.spending_insight}</p>
              )}
              {aiInsights.supplier_performance_analysis.recommendations?.length > 0 && (
                <ul className="space-y-1.5">
                  {aiInsights.supplier_performance_analysis.recommendations.map((r: string, i: number) => (
                    <li key={i} className="flex items-start gap-1.5 text-[11px]" style={{ color: TX2 }}>
                      <ShieldCheck size={10} className="shrink-0 mt-0.5" style={{ color: V }} />
                      {r}
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          )}

          {/* ── Product Performance + Inventory Analysis ── */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {aiInsights.product_performance && (
              <Card>
                <SectionHead title="Product Performance" subtitle="Best sellers and underperformers" />
                {aiInsights.product_performance.best_sellers?.length > 0 && (
                  <div className="mb-3">
                    <span className="text-[10px] font-bold mb-1.5 block" style={{ color: SUCCESS }}>Best Sellers</span>
                    <div className="space-y-1.5">
                      {aiInsights.product_performance.best_sellers.map((p: string, i: number) => (
                        <div key={i} className="flex items-center gap-2 text-[11px]" style={{ color: TX2 }}>
                          <div className="w-4 h-4 rounded-full flex items-center justify-center text-[8px] font-bold" style={{ background: SUCCESS, color: '#fff' }}>{i + 1}</div>
                          {p}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {aiInsights.product_performance.underperforming?.length > 0 && (
                  <div className="mb-3">
                    <span className="text-[10px] font-bold mb-1.5 block" style={{ color: ERROR }}>Underperforming</span>
                    {aiInsights.product_performance.underperforming.map((p: string, i: number) => (
                      <div key={i} className="flex items-center gap-1.5 text-[11px] mb-1" style={{ color: TX2 }}>
                        <TrendingDown size={10} style={{ color: ERROR }} />
                        {p}
                      </div>
                    ))}
                  </div>
                )}
                {aiInsights.product_performance.recommendations?.length > 0 && (
                  <div>
                    <span className="text-[10px] font-bold mb-1.5 block" style={{ color: V }}>Recommendations</span>
                    <ul className="space-y-1.5">
                      {aiInsights.product_performance.recommendations.map((r: string, i: number) => (
                        <li key={i} className="flex items-start gap-1.5 text-[11px]" style={{ color: TX2 }}>
                          <Zap size={10} className="shrink-0 mt-0.5" style={{ color: V }} />
                          {r}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </Card>
            )}

            {aiInsights.inventory_analysis && (
              <Card>
                <SectionHead title="Inventory Analysis" subtitle="Stock health and restocking needs" />
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full" style={{
                    background: aiInsights.inventory_analysis.status === 'healthy' ? "var(--success-bg)" : aiInsights.inventory_analysis.status === 'warning' ? "var(--warning-bg)" : "var(--error-bg)",
                    color: aiInsights.inventory_analysis.status === 'healthy' ? SUCCESS : aiInsights.inventory_analysis.status === 'warning' ? WARNING : ERROR
                  }}>
                    {aiInsights.inventory_analysis.status?.toUpperCase()}
                  </span>
                  {aiInsights.inventory_analysis.restock_urgency && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{
                      background: aiInsights.inventory_analysis.restock_urgency === 'high' ? "var(--error-bg)" : aiInsights.inventory_analysis.restock_urgency === 'medium' ? "var(--warning-bg)" : "var(--success-bg)",
                      color: aiInsights.inventory_analysis.restock_urgency === 'high' ? ERROR : aiInsights.inventory_analysis.restock_urgency === 'medium' ? WARNING : SUCCESS
                    }}>
                      Restock: {aiInsights.inventory_analysis.restock_urgency}
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-2 mb-3">
                  <div className="p-2 rounded-lg text-center" style={{ background: "var(--surface)" }}>
                    <span className="text-sm font-bold block" style={{ color: TX }}>{aiInsights.inventory_analysis.total_skus ?? '—'}</span>
                    <span className="text-[10px]" style={{ color: TX2 }}>Total SKUs</span>
                  </div>
                  <div className="p-2 rounded-lg text-center" style={{ background: "var(--surface)" }}>
                    <span className="text-sm font-bold block" style={{ color: TX }}>${aiInsights.inventory_analysis.total_value?.toLocaleString() ?? '—'}</span>
                    <span className="text-[10px]" style={{ color: TX2 }}>Total Value</span>
                  </div>
                  <div className="p-2 rounded-lg text-center" style={{ background: aiInsights.inventory_analysis.low_stock_count > 0 ? "var(--error-bg)" : "var(--success-bg)" }}>
                    <span className="text-sm font-bold block" style={{ color: aiInsights.inventory_analysis.low_stock_count > 0 ? ERROR : SUCCESS }}>{aiInsights.inventory_analysis.low_stock_count ?? 0}</span>
                    <span className="text-[10px]" style={{ color: TX2 }}>Low Stock</span>
                  </div>
                </div>
                {aiInsights.inventory_analysis.critical_items?.length > 0 && (
                  <div className="mb-3">
                    <span className="text-[10px] font-bold mb-1.5 block" style={{ color: ERROR }}>Critical Items</span>
                    <div className="flex flex-wrap gap-1.5">
                      {aiInsights.inventory_analysis.critical_items.map((item: string, i: number) => (
                        <span key={i} className="text-[10px] font-semibold px-2 py-1 rounded-lg" style={{ background: "var(--error-bg)", color: ERROR }}>{item}</span>
                      ))}
                    </div>
                  </div>
                )}
                {aiInsights.inventory_analysis.recommendations?.length > 0 && (
                  <div>
                    <span className="text-[10px] font-bold mb-1.5 block" style={{ color: V }}>Restock Recommendations</span>
                    <ul className="space-y-1.5">
                      {aiInsights.inventory_analysis.recommendations.map((r: string, i: number) => (
                        <li key={i} className="flex items-start gap-1.5 text-[11px]" style={{ color: TX2 }}>
                          <PackageOpen size={10} className="shrink-0 mt-0.5" style={{ color: V }} />
                          {r}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </Card>
            )}
          </div>

          {/* ── AI Risk Alerts ── */}
          {aiInsights.risks?.length > 0 && (
            <Card>
              <SectionHead title="AI Risk Alerts" subtitle="Business risks detected from your data" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {aiInsights.risks.map((risk: any, i: number) => (
                  <div key={i} className="p-4 rounded-xl border" style={{ borderColor: risk.severity === 'high' ? "var(--error-border)" : risk.severity === 'medium' ? "var(--warning-border)" : BD }}>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{
                        background: risk.severity === 'high' ? "var(--error-bg)" : risk.severity === 'medium' ? "var(--warning-bg)" : "var(--success-bg)",
                        color: risk.severity === 'high' ? ERROR : risk.severity === 'medium' ? WARNING : SUCCESS
                      }}>
                        {risk.severity?.toUpperCase()}
                      </span>
                      {risk.category && (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full" style={{ background: "var(--surface-2)", color: TX2 }}>
                          {risk.category}
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-semibold mb-1" style={{ color: TX }}>{risk.description}</p>
                    {risk.impact && <p className="text-[10px] mb-1" style={{ color: TX2 }}>Impact: {risk.impact}</p>}
                    {risk.mitigation && <p className="text-[10px]" style={{ color: V }}>Mitigation: {risk.mitigation}</p>}
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* ── AI Opportunity Analysis ── */}
          {aiInsights.opportunities?.length > 0 && (
            <Card>
              <SectionHead title="AI Opportunity Analysis" subtitle="Growth and improvement opportunities" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {aiInsights.opportunities.map((opp: any, i: number) => (
                  <div key={i} className="p-4 rounded-xl border" style={{ borderColor: "var(--primary-border)", background: "var(--primary-lighter)" }}>
                    <div className="flex items-center gap-2 mb-2">
                      {opp.category && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ background: VL, color: V }}>
                          {opp.category}
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-semibold mb-1" style={{ color: TX }}>{opp.description}</p>
                    {opp.impact && <p className="text-[10px] mb-1" style={{ color: TX2 }}>Impact: {opp.impact}</p>}
                    {opp.action && (
                      <p className="text-[10px] flex items-center gap-1" style={{ color: V }}>
                        <ArrowUpRight size={10} />
                        {opp.action}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* ── Actionable Recommendations ── */}
          {aiInsights.actionable_recommendations?.length > 0 && (
            <Card>
              <SectionHead title="Actionable Recommendations" subtitle="Priority-ranked actions for your team" />
              <div className="space-y-3">
                {aiInsights.actionable_recommendations.map((rec: any, i: number) => (
                  <div key={i} className="flex items-start gap-3 p-4 rounded-xl border" style={{ borderColor: BD }}>
                    <span className="text-[10px] font-bold px-2 py-1 rounded-full shrink-0 mt-0.5" style={{
                      background: rec.priority === 'high' ? "var(--error-bg)" : rec.priority === 'medium' ? "var(--warning-bg)" : "var(--success-bg)",
                      color: rec.priority === 'high' ? ERROR : rec.priority === 'medium' ? WARNING : SUCCESS
                    }}>
                      {rec.priority?.toUpperCase()}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <p className="text-xs font-semibold" style={{ color: TX }}>{rec.action}</p>
                        {rec.category && (
                          <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded-full" style={{ background: "var(--surface-2)", color: TX2 }}>{rec.category}</span>
                        )}
                      </div>
                      <p className="text-[10px] mb-1" style={{ color: TX2 }}>{rec.reason}</p>
                      <p className="text-[10px] flex items-center gap-1" style={{ color: V }}>
                        <Target size={10} />
                        {rec.expected_outcome}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Unusual Patterns */}
          {aiInsights.unusual_patterns?.detected && aiInsights.unusual_patterns.patterns?.length > 0 && (
            <Card>
              <SectionHead title="Unusual Patterns Detected" subtitle="Anomalies found in your transaction data" />
              <div className="space-y-2">
                {aiInsights.unusual_patterns.patterns.map((p: string, i: number) => (
                  <div key={i} className="flex items-start gap-2 p-3 rounded-xl" style={{ background: "var(--warning-bg)" }}>
                    <AlertTriangle size={12} className="shrink-0 mt-0.5" style={{ color: WARNING }} />
                    <span className="text-xs" style={{ color: TX2 }}>{p}</span>
                  </div>
                ))}
              </div>
              {aiInsights.unusual_patterns.possible_causes?.length > 0 && (
                <div className="mt-3">
                  <span className="text-[10px] font-bold mb-1.5 block" style={{ color: TX }}>Possible Causes</span>
                  <ul className="space-y-1.5">
                    {aiInsights.unusual_patterns.possible_causes.map((c: string, i: number) => (
                      <li key={i} className="flex items-start gap-1.5 text-[11px]" style={{ color: TX2 }}>
                        <Info size={10} className="shrink-0 mt-0.5" style={{ color: INFO }} />
                        {c}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </Card>
          )}
        </div>
      ) : null}
    </div>
  );
}

function UserAvatar({ avatarUrl, name, size = 32, className = "" }: { avatarUrl?: string | null; name: string; size?: number; className?: string }) {
  const initials = name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();
  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={name}
        className={`rounded-full object-cover shrink-0 ${className}`}
        style={{ width: size, height: size }}
        onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; (e.target as HTMLImageElement).nextElementSibling?.classList.remove('hidden'); }}
      />
    );
  }
  return null;
}

function UserAvatarFallback({ name, size = 32, className = "" }: { name: string; size?: number; className?: string }) {
  const initials = name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();
  return (
    <div
      className={`rounded-full flex items-center justify-center text-white font-bold shrink-0 ${className}`}
      style={{ width: size, height: size, background: "linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)", fontSize: size * 0.35 }}
    >
      {initials}
    </div>
  );
}

function ProfilePage() {
  const { user, updateUser } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [changingPwd, setChangingPwd] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [pwdForm, setPwdForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [pwdMsg, setPwdMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [notifPref, setNotifPref] = useState(true);

  const [form, setForm] = useState({
    name: user?.name || "",
    username: user?.username || "",
    email: user?.email || "",
    phone: user?.phone || "",
  });

  const initialFormRef = useRef({
    name: user?.name || "",
    username: user?.username || "",
    email: user?.email || "",
    phone: user?.phone || "",
  });

  const isDirty = JSON.stringify(form) !== JSON.stringify(initialFormRef.current);

  const formatDate = (dateStr: string | null | undefined) => {
    if (!dateStr) return "—";
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return "—";
      return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    } catch { return "—"; }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("avatar", file);
      const res = await fetch(`/api/avatars/${user.id}/avatar`, {
        method: "POST",
        headers: { Authorization: `Bearer ${getToken()}` },
        body: fd,
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || "Upload failed");
      updateUser({ avatar_url: data.data.avatar_url });
    } catch (err: any) {
      setMsg({ type: "err", text: err.message });
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleRemoveAvatar = async () => {
    if (!user) return;
    setUploading(true);
    try {
      const res = await fetch(`/api/avatars/${user.id}/avatar`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || "Remove failed");
      updateUser({ avatar_url: null });
    } catch (err: any) {
      setMsg({ type: "err", text: err.message });
    } finally {
      setUploading(false);
    }
  };

  const handleSaveProfile = async () => {
    if (!form.name.trim() || !form.email.trim()) { setMsg({ type: "err", text: "Name and email are required" }); return; }
    setSaving(true); setMsg(null);
    try {
      const data = await apiFetch<any>("/auth/me", { method: "PUT", body: JSON.stringify({ name: form.name.trim(), username: form.username.trim(), email: form.email.trim(), phone: form.phone.trim() }) });
      const updated = data.data || data;
      updateUser({ name: updated.name, username: updated.username, email: updated.email, phone: updated.phone });
      initialFormRef.current = { name: form.name.trim(), username: form.username.trim(), email: form.email.trim(), phone: form.phone.trim() };
      setMsg({ type: "ok", text: "Profile updated successfully" });
    } catch (err: any) {
      setMsg({ type: "err", text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async () => {
    if (!pwdForm.currentPassword || !pwdForm.newPassword) { setPwdMsg({ type: "err", text: "All fields are required" }); return; }
    if (pwdForm.newPassword !== pwdForm.confirmPassword) { setPwdMsg({ type: "err", text: "New passwords do not match" }); return; }
    if (pwdForm.newPassword.length < 6) { setPwdMsg({ type: "err", text: "Password must be at least 6 characters" }); return; }
    setChangingPwd(true); setPwdMsg(null);
    try {
      await apiFetch("/auth/change-password", { method: "PUT", body: JSON.stringify({ currentPassword: pwdForm.currentPassword, newPassword: pwdForm.newPassword }) });
      setPwdMsg({ type: "ok", text: "Password changed successfully" });
      setPwdForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err: any) {
      setPwdMsg({ type: "err", text: err.message });
    } finally {
      setChangingPwd(false);
    }
  };

  const handleCancel = () => {
    setForm({ ...initialFormRef.current });
    setMsg(null);
  };

  const handleReset = () => {
    setForm({ name: "", username: "", email: "", phone: "" });
    setMsg(null);
    setPwdForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    setPwdMsg(null);
  };

  const initials = (user?.name || "U").split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase();

  const inputCls = "w-full px-3.5 py-2.5 rounded-xl border text-sm transition-all duration-200 input-modern focus:outline-none";
  const readOnlyCls = "w-full px-3.5 py-2.5 rounded-xl border text-sm cursor-not-allowed";

  return (
    <div className="space-y-6">
      <PageHeader title="Profile Settings" subtitle="Manage your account information and security" />

      <div className="flex flex-col lg:flex-row gap-6">
        {/* ── Left Panel ── */}
        <div className="w-full lg:w-80 shrink-0">
          <Card className="lg:sticky lg:top-6">
            <div className="flex flex-col items-center text-center">
              <div className="group relative mb-5">
                <div className="w-28 h-28 rounded-full overflow-hidden ring-4 ring-violet-100 transition-all duration-300 group-hover:ring-violet-200"
                  style={{ boxShadow: "0 4px 20px rgba(91, 33, 182, 0.12)" }}>
                  {user?.avatar_url ? (
                    <img src={user.avatar_url} alt={user.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white text-3xl font-bold"
                      style={{ background: "linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)" }}>
                      {initials}
                    </div>
                  )}
                </div>
                {uploading && (
                  <div className="absolute inset-0 rounded-full flex items-center justify-center" style={{ background: "rgba(0,0,0,0.5)" }}>
                    <RefreshCw size={24} className="animate-spin text-white" />
                  </div>
                )}
                <button onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-0.5 right-0.5 w-9 h-9 rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-all duration-200 hover:scale-110"
                  style={{ background: "linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)", boxShadow: "0 2px 10px rgba(91, 33, 182, 0.35)" }}
                  aria-label="Change profile picture">
                  <Camera size={15} />
                </button>
              </div>

              <h3 className="text-lg font-bold" style={{ color: TX }}>{user?.name || "Admin"}</h3>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold mt-2"
                style={{ background: VL, color: V }}>
                <ShieldCheck size={12} />
                {user?.role || "Administrator"}
              </span>

              <div className="w-full my-5" style={{ borderTop: `1px solid ${BD}` }} />

              <div className="w-full space-y-3.5">
                <div className="flex items-center gap-3 text-sm">
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ background: "var(--success-bg)" }}>
                    <CheckCircle size={13} style={{ color: SUCCESS }} />
                  </div>
                  <span style={{ color: TX2 }}>Status</span>
                  <span className="ml-auto font-semibold text-xs px-2 py-0.5 rounded-full" style={{ background: "var(--success-bg)", color: SUCCESS }}>{user?.status || "Active"}</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ background: VL }}>
                    <Calendar size={13} style={{ color: V }} />
                  </div>
                  <span style={{ color: TX2 }}>Joined</span>
                  <span className="ml-auto font-semibold text-xs" style={{ color: TX }}>{formatDate(user?.created_at)}</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ background: "var(--info-bg)" }}>
                    <Clock size={13} style={{ color: INFO }} />
                  </div>
                  <span style={{ color: TX2 }}>Last Login</span>
                  <span className="ml-auto font-semibold text-xs" style={{ color: TX }}>{formatDate(user?.last_login)}</span>
                </div>
              </div>

              <div className="w-full my-5" style={{ borderTop: `1px solid ${BD}` }} />

              <input ref={fileInputRef} type="file" accept="image/jpeg,image/jpg,image/png,image/webp" className="hidden" onChange={handleAvatarUpload} />
              <div className="w-full space-y-2">
                <button onClick={() => fileInputRef.current?.click()} disabled={uploading}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white transition-all duration-200 btn-primary-modern disabled:opacity-50 disabled:cursor-not-allowed">
                  <Camera size={14} />
                  {uploading ? "Uploading…" : "Change Picture"}
                </button>
                {user?.avatar_url && (
                  <button onClick={handleRemoveAvatar} disabled={uploading}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 border hover:bg-gray-50 disabled:opacity-50"
                    style={{ color: TX2, borderColor: BD }}>
                    Remove Photo
                  </button>
                )}
              </div>
            </div>
          </Card>
        </div>

        {/* ── Right Panel ── */}
        <div className="flex-1 min-w-0 space-y-6">
          {/* Account Information */}
          <Card>
            <SectionHead title="Account Information" subtitle="Manage your personal details" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: TX2 }}>Full Name</label>
                <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                  className={inputCls} style={{ borderColor: BD, color: TX }} />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: TX2 }}>Username</label>
                <input value={form.username} onChange={e => setForm({ ...form, username: e.target.value })}
                  className={inputCls} style={{ borderColor: BD, color: TX }} placeholder="Enter username" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: TX2 }}>Email Address</label>
                <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                  className={inputCls} style={{ borderColor: BD, color: TX }} />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: TX2 }}>Contact Number</label>
                <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })}
                  className={inputCls} style={{ borderColor: BD, color: TX }} placeholder="Enter phone number" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold mb-1.5" style={{ color: TX2 }}>Role</label>
                <input value={user?.role || "—"} readOnly
                  className={readOnlyCls} style={{ borderColor: BD, color: TX2, background: BG }} />
              </div>
            </div>
          </Card>

          {/* Security */}
          <Card>
            <SectionHead title="Security" subtitle="Update your account password" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold mb-1.5" style={{ color: TX2 }}>Current Password</label>
                <input type="password" value={pwdForm.currentPassword} onChange={e => setPwdForm({ ...pwdForm, currentPassword: e.target.value })}
                  className={inputCls} style={{ borderColor: BD, color: TX }} placeholder="Enter current password" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: TX2 }}>New Password</label>
                <input type="password" value={pwdForm.newPassword} onChange={e => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
                  className={inputCls} style={{ borderColor: BD, color: TX }} placeholder="Enter new password" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: TX2 }}>Confirm Password</label>
                <input type="password" value={pwdForm.confirmPassword} onChange={e => setPwdForm({ ...pwdForm, confirmPassword: e.target.value })}
                  className={inputCls} style={{ borderColor: BD, color: TX }} placeholder="Confirm new password" />
              </div>
            </div>
            {pwdMsg && (
              <div className="mt-4 text-xs font-medium px-4 py-2.5 rounded-xl flex items-center gap-2"
                style={{ background: pwdMsg.type === "ok" ? "var(--success-bg)" : "var(--error-bg)", color: pwdMsg.type === "ok" ? SUCCESS : ERROR }}>
                {pwdMsg.type === "ok" ? <CheckCircle size={14} /> : <AlertTriangle size={14} />}
                {pwdMsg.text}
              </div>
            )}
            <div className="mt-5">
              <PrimaryBtn onClick={handleChangePassword} icon={changingPwd ? undefined : ShieldCheck}>
                {changingPwd ? "Changing…" : "Change Password"}
              </PrimaryBtn>
            </div>
          </Card>

          {/* Preferences */}
          <Card>
            <SectionHead title="Preferences" subtitle="Customize your experience" />
            <div className="space-y-5">
              <ThemeSettings />
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-semibold" style={{ color: TX }}>Email Notifications</div>
                  <div className="text-xs mt-0.5" style={{ color: TX2 }}>Receive email updates about your account</div>
                </div>
                <button onClick={() => setNotifPref(!notifPref)}
                  className="relative w-11 h-6 rounded-full transition-colors duration-200"
                  style={{ background: notifPref ? V : "var(--switch-background)" }}
                  role="switch" aria-checked={notifPref} aria-label="Toggle email notifications">
                  <span className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform duration-200"
                    style={{ transform: notifPref ? "translateX(20px)" : "translateX(0)" }} />
                </button>
              </div>
            </div>
          </Card>

          {/* Messages */}
          {msg && (
            <div className="flex items-center gap-2.5 text-sm font-medium px-4 py-3 rounded-xl animate-scale-in"
              style={{ background: msg.type === "ok" ? "var(--success-bg)" : "var(--error-bg)", color: msg.type === "ok" ? SUCCESS : ERROR, border: `1px solid ${msg.type === "ok" ? "var(--success-border)" : "var(--error-border)"}` }}>
              {msg.type === "ok" ? <CheckCircle size={16} /> : <AlertTriangle size={16} />}
              {msg.text}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <PrimaryBtn onClick={handleSaveProfile} icon={saving ? undefined : CheckCircle}>
              {saving ? "Saving…" : "Save Changes"}
            </PrimaryBtn>
            <button onClick={handleCancel} disabled={!isDirty}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border bg-white transition-all duration-200 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
              style={{ color: TX, borderColor: BD }}>
              Cancel
            </button>
            <button onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 text-gray-500 hover:text-gray-700 hover:bg-gray-50">
              Reset Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function UsersPage({ data }: { data: ReturnType<typeof useData> }) {
  const { users, refresh } = data;
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "Staff", department: "General" });
  const [avatarModal, setAvatarModal] = useState<string | null>(null);
  const [previewUser, setPreviewUser] = useState<any>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try { await apiFetch('/users', { method: 'POST', body: JSON.stringify(form) }); setShowModal(false); setForm({ name: "", email: "", password: "", role: "Staff", department: "General" }); refresh(); } catch(err: any) { alert(err.message); }
  };

  const handleAvatarUpload = async (userId: string, file: File) => {
    if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(file.type)) {
      setUploadError('Only JPG, JPEG, PNG, and WEBP images are allowed');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError('File size must be under 5MB');
      return;
    }
    setUploading(true);
    setUploadError(null);
    try {
      const formData = new FormData();
      formData.append('avatar', file);
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/users/${userId}/avatar`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || 'Upload failed');
      refresh();
      setAvatarModal(null);
    } catch (err: any) {
      setUploadError(err.message);
    }
    setUploading(false);
  };

  const handleAvatarRemove = async (userId: string) => {
    try {
      await apiFetch(`/users/${userId}/avatar`, { method: 'DELETE' });
      refresh();
      setAvatarModal(null);
    } catch (err: any) {
      setUploadError(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="User Management" subtitle={`${users.length} registered users · Role-based access control`}>
        <SecondaryBtn icon={Download} onClick={() => safeExport('Users', 'Excel', () => ({
          title: "Users Report",
          headers: ["Name", "Email", "Role", "Department", "Status", "Last Login"],
          rows: users.map((u: any) => [u.name, u.email, u.role, u.dept, u.status, u.lastLogin]),
          summary: { "Total Users": String(users.length), "Active": String(users.filter((u: any) => u.status === 'Active').length), "Admins": String(users.filter((u: any) => u.role === 'Administrator').length) },
          totalRecords: users.length,
        }))}>Export</SecondaryBtn>
        <PrimaryBtn icon={Plus} onClick={() => setShowModal(true)}>Invite User</PrimaryBtn>
      </PageHeader>

      <Card p={false} className="chart-card">
        <div className="p-5 border-b flex flex-wrap items-center gap-3" style={{ borderColor: BD }}>
          <SearchBar placeholder="Search users by name or email…" className="flex-1 min-w-[200px] max-w-xs" />
          <select className="border rounded-xl px-3 py-2 text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500" style={{ borderColor: BD, color: TX2 }}>
            <option>All Roles</option>
            <option>Administrator</option>
            <option>Manager</option>
            <option>Staff</option>
          </select>
          <select className="border rounded-xl px-3 py-2 text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500" style={{ borderColor: BD, color: TX2 }}>
            <option>All Statuses</option>
            <option>Active</option>
            <option>Suspended</option>
          </select>
        </div>
        <TableBase headers={["User", "Email", "Role", "Department", "Status", "Last Login", ""]}>
          {users.map((u, i) => (
            <TableRow key={u.email} last={i === users.length - 1}>
              <td className="px-5 py-3.5">
                <div className="flex items-center gap-2.5">
                  <button
                    onClick={() => setAvatarModal(u.email)}
                    className="relative group cursor-pointer shrink-0"
                    title="Change avatar"
                  >
                    <div className="rounded-full overflow-hidden" style={{ width: 32, height: 32 }}>
                      <UserAvatar avatarUrl={u.avatar_url} name={u.name} size={32} />
                      <UserAvatarFallback name={u.name} size={32} className={u.avatar_url ? 'hidden' : ''} />
                    </div>
                    <div className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
                    </div>
                  </button>
                  <span className="text-sm font-semibold" style={{ color: TX }}>{u.name}</span>
                </div>
              </td>
              <TdSub>{u.email}</TdSub>
              <td className="px-5 py-3.5">
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full" style={{ background: VL, color: V }}>{u.role}</span>
              </td>
              <TdSub>{u.dept}</TdSub>
              <Td><StatusBadge label={u.status} /></Td>
              <TdSub>{u.lastLogin}</TdSub>
              <td className="px-5 py-3.5">
                <div className="flex items-center gap-1">
                  <GhostBtn icon={Eye} onClick={() => setPreviewUser(u)}>View</GhostBtn>
                  <button className="text-gray-400 hover:text-gray-600 transition-colors focus-visible:ring-2 focus-visible:ring-violet-500 rounded" aria-label="More options"><MoreHorizontal size={14} /></button>
                </div>
              </td>
            </TableRow>
          ))}
        </TableBase>
        <Pagination total={users.length || 5} />
      </Card>

      {/* Avatar Upload Modal */}
      {avatarModal && (() => {
        const u = users.find(u => u.email === avatarModal);
        if (!u) return null;
        return (
          <Modal title="Profile Picture" onClose={() => { setAvatarModal(null); setUploadError(null); }}>
            <div className="flex flex-col items-center gap-4">
              <div className="w-24 h-24 rounded-full overflow-hidden ring-4 ring-violet-100">
                <UserAvatar avatarUrl={u.avatar_url} name={u.name} size={96} />
                <UserAvatarFallback name={u.name} size={96} className={u.avatar_url ? 'hidden' : ''} />
              </div>
              <p className="text-sm font-semibold" style={{ color: TX }}>{u.name}</p>
              <p className="text-xs" style={{ color: TX2 }}>{u.email}</p>
              {uploadError && (
                <div className="w-full p-3 rounded-xl text-xs font-medium" style={{ background: "var(--error-bg)", color: ERROR }}>{uploadError}</div>
              )}
              <div className="flex gap-2 w-full">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="btn-primary-modern flex-1 py-2.5 rounded-xl text-sm font-bold text-white disabled:opacity-50"
                >
                  {uploading ? 'Uploading…' : 'Upload Photo'}
                </button>
                {u.avatar_url && (
                  <button
                    onClick={() => handleAvatarRemove(u.email)}
                    disabled={uploading}
                    className="flex-1 py-2.5 rounded-xl text-sm font-bold border transition-colors hover:bg-red-50"
                    style={{ borderColor: ERROR, color: ERROR }}
                  >
                    Remove
                  </button>
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/webp"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleAvatarUpload(u.email, file);
                  e.target.value = '';
                }}
              />
              <p className="text-[10px] text-center" style={{ color: TX2 }}>JPG, PNG, or WEBP. Max 5MB. Images are resized to 256x256.</p>
            </div>
          </Modal>
        );
      })()}

      {/* Avatar Preview Modal */}
      {previewUser && (
        <Modal title="User Profile" onClose={() => setPreviewUser(null)}>
          <div className="flex flex-col items-center gap-4">
            <div className="w-28 h-28 rounded-full overflow-hidden ring-4 ring-violet-100">
              <UserAvatar avatarUrl={previewUser.avatar_url} name={previewUser.name} size={112} />
              <UserAvatarFallback name={previewUser.name} size={112} className={previewUser.avatar_url ? 'hidden' : ''} />
            </div>
            <div className="text-center">
              <p className="text-base font-bold" style={{ color: TX }}>{previewUser.name}</p>
              <p className="text-xs mt-0.5" style={{ color: TX2 }}>{previewUser.email}</p>
            </div>
            <div className="grid grid-cols-2 gap-3 w-full">
              <div className="p-3 rounded-xl text-center" style={{ background: VL }}>
                <span className="text-xs font-bold block" style={{ color: V }}>{previewUser.role}</span>
                <span className="text-[10px]" style={{ color: TX2 }}>Role</span>
              </div>
              <div className="p-3 rounded-xl text-center" style={{ background: previewUser.status === 'Active' ? "var(--success-bg)" : "var(--error-bg)" }}>
                <span className="text-xs font-bold block" style={{ color: previewUser.status === 'Active' ? SUCCESS : ERROR }}>{previewUser.status}</span>
                <span className="text-[10px]" style={{ color: TX2 }}>Status</span>
              </div>
              <div className="p-3 rounded-xl text-center" style={{ background: "var(--surface)" }}>
                <span className="text-xs font-bold block" style={{ color: TX }}>{previewUser.dept}</span>
                <span className="text-[10px]" style={{ color: TX2 }}>Department</span>
              </div>
              <div className="p-3 rounded-xl text-center" style={{ background: "var(--surface)" }}>
                <span className="text-xs font-bold block" style={{ color: TX }}>{previewUser.lastLogin}</span>
                <span className="text-[10px]" style={{ color: TX2 }}>Last Login</span>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {showModal && (
        <Modal title="Invite User" onClose={() => setShowModal(false)}>
          <form onSubmit={handleAdd} className="space-y-4">
            <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Name</label><input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
            <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Email</label><input type="email" required value={form.email} onChange={e=>setForm({...form,email:e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
            <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Password</label><input type="password" required value={form.password} onChange={e=>setForm({...form,password:e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Role</label><input value={form.role} onChange={e=>setForm({...form,role:e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
              <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Department</label><input value={form.department} onChange={e=>setForm({...form,department:e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
            </div>
            <button type="submit" className="btn-primary-modern w-full py-2.5 rounded-xl text-sm font-bold text-white">Create User</button>
          </form>
        </Modal>
      )}
    </div>
  );
}

function AuditPage({ data }: { data: ReturnType<typeof useData> }) {
  const { auditLogs } = data;
  return (
    <div className="space-y-6">
      <PageHeader title="Audit Logs" subtitle="System activity trail and compliance records">
        <SecondaryBtn icon={Filter}>Filter</SecondaryBtn>
        <SecondaryBtn icon={Calendar}>Date Range</SecondaryBtn>
        <PrimaryBtn icon={Download} onClick={() => safeExport('Audit Logs', 'Excel', () => ({
          title: "Audit Logs Report",
          headers: ["User", "Role", "Action", "Module", "Result", "Timestamp", "IP Address"],
          rows: auditLogs.map((l: any) => [l.user, l.role, l.action, l.module, l.result, l.timestamp, l.ip]),
          summary: { "Total Logs": String(auditLogs.length) },
          totalRecords: auditLogs.length,
        }))}>Export Logs</PrimaryBtn>
      </PageHeader>

      <Card p={false} className="chart-card">
        <div className="p-5 border-b flex flex-wrap items-center gap-3" style={{ borderColor: BD }}>
          <SearchBar placeholder="Search by user, action, or module…" className="flex-1 min-w-[200px] max-w-md" />
          <select className="border rounded-xl px-3 py-2 text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500" style={{ borderColor: BD, color: TX2 }}>
            <option>All Results</option>
            <option>Success</option>
            <option>Failed</option>
          </select>
          <select className="border rounded-xl px-3 py-2 text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500" style={{ borderColor: BD, color: TX2 }}>
            <option>All Modules</option>
            <option>Reports</option>
            <option>Inventory</option>
            <option>Cloud Sync</option>
          </select>
        </div>
        <TableBase headers={["Log ID", "User", "Role", "Action", "Module", "Timestamp", "IP Address", "Result"]}>
          {auditLogs.map((log, i) => (
            <TableRow key={log.id} last={i === auditLogs.length - 1}>
              <Td mono>{log.id}</Td>
              <td className="px-5 py-3.5">
                <span className="text-sm font-semibold" style={{ color: TX }}>{log.user}</span>
              </td>
              <td className="px-5 py-3.5">
                <span className="text-xs font-medium px-2 py-1 rounded-lg" style={{ background: "var(--surface-2)", color: TX2 }}>{log.role}</span>
              </td>
              <TdSub>{log.action}</TdSub>
              <td className="px-5 py-3.5">
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full" style={{ background: VL, color: V }}>{log.module}</span>
              </td>
              <Td mono>{log.timestamp}</Td>
              <Td mono>{log.ip}</Td>
              <td className="px-5 py-3.5">
                {log.result === "Success"
                  ? <span className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: SUCCESS }}><CheckCircle size={12} />Success</span>
                  : <span className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: ERROR }}><XCircle size={12} />Failed</span>}
              </td>
            </TableRow>
          ))}
        </TableBase>
        <Pagination total={1284} />
      </Card>
    </div>
  );
}

function SalesPage({ data }: { data: ReturnType<typeof useData> }) {
  const { salesTransactions, salesTrendData, refresh } = data;
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ customer_name: "", product_name: "", sku: "", category: "", quantity: 1, unit_price: 0, total_amount: 0, status: "Completed" });
  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try { await apiFetch('/sales/transactions', { method: 'POST', body: JSON.stringify(form) }); setShowModal(false); setForm({ customer_name: "", product_name: "", sku: "", category: "", quantity: 1, unit_price: 0, total_amount: 0, status: "Completed" }); refresh(); } catch(err: any) { alert(err.message); }
  };
  return (
    <div className="space-y-6">
      <PageHeader title="Sales Management" subtitle="Track sales transactions, quotations, and order history">
        <SecondaryBtn icon={Download} onClick={() => safeExport('Sales Transactions', 'Excel', () => ({
          title: "Sales Transactions",
          headers: ["Customer", "Product", "SKU", "Category", "Qty", "Amount", "Status"],
          rows: (salesTransactions.length ? salesTransactions : []).map((tx: any) => [tx.customer_name || 'N/A', tx.product_name, tx.sku, tx.category, tx.quantity, `$${tx.total_amount || 0}`, tx.status]),
          summary: { "Total Transactions": String(salesTransactions.length), "Total Revenue": `$${(salesTransactions.reduce((s: number, tx: any) => s + (parseFloat(tx.total_amount) || 0), 0)).toFixed(2)}` },
          totalRecords: salesTransactions.length,
        }))}>Export</SecondaryBtn>
        <PrimaryBtn icon={Plus} onClick={() => setShowModal(true)}>New Transaction</PrimaryBtn>
      </PageHeader>
      <Card p={false}>
        <TableBase headers={["Customer", "Product", "SKU", "Category", "Qty", "Amount", "Status", ""]}>
          {(salesTransactions.length ? salesTransactions : []).map((tx: any, i: number) => (
            <TableRow key={tx.id || i} last={i === salesTransactions.length - 1}>
              <td className="px-5 py-3.5 text-sm font-semibold" style={{ color: TX }}>{tx.customer_name || 'N/A'}</td>
              <td className="px-5 py-3.5 text-sm" style={{ color: TX }}>{tx.product_name}</td>
              <Td mono>{tx.sku}</Td>
              <TdSub>{tx.category}</TdSub>
              <TdSub>{tx.quantity}</TdSub>
              <td className="px-5 py-3.5 text-sm font-bold" style={{ color: V }}>${tx.total_amount}</td>
              <Td><StatusBadge label={tx.status} /></Td>
              <td className="px-5 py-3.5">
                <button className="text-gray-400 hover:text-gray-600 transition-colors focus-visible:ring-2 focus-visible:ring-violet-500 rounded" aria-label="More options"><MoreHorizontal size={14} /></button>
              </td>
            </TableRow>
          ))}
        </TableBase>
      </Card>
      {showModal && (
        <Modal title="New Sales Transaction" onClose={() => setShowModal(false)}>
          <form onSubmit={handleAdd} className="space-y-4">
            <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Customer Name</label><input required value={form.customer_name} onChange={e=>setForm({...form,customer_name:e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
            <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Product Name</label><input required value={form.product_name} onChange={e=>setForm({...form,product_name:e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
            <div className="grid grid-cols-3 gap-3">
              <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>SKU</label><input value={form.sku} onChange={e=>setForm({...form,sku:e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
              <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Category</label><input value={form.category} onChange={e=>setForm({...form,category:e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
              <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Quantity</label><input type="number" value={form.quantity} onChange={e=>setForm({...form,quantity:+e.target.value,total_amount:+e.target.value*form.unit_price})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Unit Price</label><input type="number" step="0.01" value={form.unit_price} onChange={e=>setForm({...form,unit_price:+e.target.value,total_amount:form.quantity*+e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
              <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Total Amount</label><input type="number" step="0.01" value={form.total_amount} onChange={e=>setForm({...form,total_amount:+e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
            </div>
            <button type="submit" className="btn-primary-modern w-full py-2.5 rounded-xl text-sm font-bold text-white">Save Transaction</button>
          </form>
        </Modal>
      )}
    </div>
  );
}

function SettingsPage({ data }: { data: ReturnType<typeof useData> }) {
  const { settings, refresh } = data;
  const grouped = settings.reduce((acc: any, s: any) => { (acc[s.category] = acc[s.category] || []).push(s); return acc; }, {});
  const [editKey, setEditKey] = useState<string | null>(null);
  const [editVal, setEditVal] = useState("");
  const handleSave = async (key: string, category: string) => {
    try { await apiFetch(`/settings/${key}`, { method: 'PUT', body: JSON.stringify({ value: editVal, category }) }); setEditKey(null); refresh(); } catch(err: any) { alert(err.message); }
  };
  return (
    <div className="space-y-6">
      <PageHeader title="Settings" subtitle="System configuration, preferences, and integrations">
        <SecondaryBtn icon={Download} onClick={() => {
          const flatSettings: any[] = Object.entries(grouped).flatMap(([cat, items]: [string, any]) => items);
          safeExport('System Settings', 'Excel', () => ({
            title: "System Settings",
            headers: ["Key", "Value", "Category"],
            rows: flatSettings.map((s: any) => [s.key_name, s.value, s.category]),
            summary: { "Total Settings": String(flatSettings.length), "Categories": String(Object.keys(grouped).length) },
            totalRecords: flatSettings.length,
          }));
        }}>Export</SecondaryBtn>
      </PageHeader>
      {Object.entries(grouped).map(([cat, items]: [string, any]) => (
        <Card key={cat}>
          <SectionHead title={cat.charAt(0).toUpperCase() + cat.slice(1)} subtitle={`${items.length} settings`} />
          <div className="space-y-3">
            {items.map((s: any) => (
              <div key={s.key_name} className="flex items-center gap-4 rounded-xl p-4 border" style={{ borderColor: BD }}>
                <div className="flex-1">
                  <div className="text-sm font-semibold" style={{ color: TX }}>{s.key_name.replace(/_/g, ' ')}</div>
                  {editKey === s.key_name ? (
                    <div className="flex items-center gap-2 mt-1">
                      <input value={editVal} onChange={e => setEditVal(e.target.value)} className="px-3 py-1.5 rounded-lg border text-sm" style={{ borderColor: BD, color: TX }} />
                      <PrimaryBtn size="sm" onClick={() => handleSave(s.key_name, s.category)}>Save</PrimaryBtn>
                      <SecondaryBtn size="sm" onClick={() => setEditKey(null)}>Cancel</SecondaryBtn>
                    </div>
                  ) : (
                    <div className="text-xs mt-0.5" style={{ color: TX2 }}>{s.value}</div>
                  )}
                </div>
                {editKey !== s.key_name && (
                  <SecondaryBtn size="sm" onClick={() => { setEditKey(s.key_name); setEditVal(s.value); }}>Edit</SecondaryBtn>
                )}
              </div>
            ))}
          </div>
        </Card>
      ))}
    </div>
  );
}

function PosPage({ data }: { data: ReturnType<typeof useData> }) {
  const { posProducts, posSales, merchandise, refresh } = data;
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState<any[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'GCash' | 'Card'>('Cash');
  const [discount, setDiscount] = useState(0);
  const [discountType, setDiscountType] = useState<'percentage' | 'fixed'>('percentage');
  const [amountTendered, setAmountTendered] = useState('');
  const [showReceipt, setShowReceipt] = useState<any>(null);
  const [busy, setBusy] = useState(false);
  const [products, setProducts] = useState<any[]>(() => Array.isArray(posProducts) ? posProducts : []);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [activeTab, setActiveTab] = useState<'pos' | 'history' | 'reports'>('pos');

  const loadProducts = async () => {
    setLoadingProducts(true);
    try {
      const payload = await apiFetch<any>('/pos/products');
      const normalized = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.data)
          ? payload.data
          : Array.isArray(payload?.products)
            ? payload.products
            : [];
      setProducts(Array.isArray(normalized) ? normalized : []);
    } catch {
      const fallback = Array.isArray(posProducts) && posProducts.length ? posProducts : merchandise;
      setProducts(Array.isArray(fallback) ? fallback : []);
    } finally {
      setLoadingProducts(false);
    }
  };

  useEffect(() => {
    if (Array.isArray(posProducts) && posProducts.length) {
      setProducts(posProducts);
      setLoadingProducts(false);
      return;
    }
    if (Array.isArray(merchandise) && merchandise.length) {
      setProducts(merchandise);
      setLoadingProducts(false);
      return;
    }
    loadProducts();
  }, [posProducts, merchandise]);

  const filteredProducts = products.filter(p =>
    !search || p.name?.toLowerCase().includes(search.toLowerCase()) ||
    p.sku?.toLowerCase().includes(search.toLowerCase()) ||
    p.barcode?.toLowerCase().includes(search.toLowerCase())
  );

  const addToCart = (product: any) => {
    setCart(prev => {
      const existing = prev.find(item => item.sku === product.sku);
      if (existing) {
        return prev.map(item =>
          item.sku === product.sku ? { ...item, quantity: item.quantity + 1, total_price: (item.quantity + 1) * item.unit_price } : item
        );
      }
      return [...prev, {
        sku: product.sku, name: product.name,
        unit_price: parseFloat(product.price), quantity: 1,
        total_price: parseFloat(product.price), stock: product.available_stock ?? product.stock,
      }];
    });
  };

  const updateQty = (sku: string, qty: number) => {
    if (qty <= 0) { setCart(prev => prev.filter(i => i.sku !== sku)); return; }
    setCart(prev => prev.map(item =>
      item.sku === sku ? { ...item, quantity: qty, total_price: qty * item.unit_price } : item
    ));
  };

  const removeFromCart = (sku: string) => setCart(prev => prev.filter(i => i.sku !== sku));

  const subtotal = cart.reduce((sum, i) => sum + i.total_price, 0);
  const discountAmt = discountType === 'fixed' ? discount : subtotal * (discount / 100);
  const afterDiscount = Math.max(0, subtotal - discountAmt);
  const tax = afterDiscount * 0.12;
  const total = afterDiscount + tax;
  const change = parseFloat(amountTendered) - total;

  const handleCheckout = async () => {
    if (!cart.length) return alert('Cart is empty');
    if (paymentMethod === 'Cash' && (!amountTendered || parseFloat(amountTendered) < total)) {
      return alert('Amount tendered must cover the total');
    }
    setBusy(true);
    try {
      const result = await apiFetch<any>('/pos/checkout', {
        method: 'POST',
        body: JSON.stringify({
          customer_name: customerName || 'Walk-in Customer',
          items: cart.map(i => ({ sku: i.sku, name: i.name, quantity: i.quantity, unit_price: i.unit_price, total_price: i.total_price })),
          payment_method: paymentMethod,
          amount_tendered: paymentMethod === 'Cash' ? parseFloat(amountTendered) : total,
          discount, discount_type: discountType,
        }),
      });
      setShowReceipt({ ...result, cart, subtotal, discount: discountAmt, tax, total, payment_method: paymentMethod, amount_tendered: paymentMethod === 'Cash' ? parseFloat(amountTendered) : total, change: paymentMethod === 'Cash' ? (parseFloat(amountTendered) - total) : 0, customer_name: customerName || 'Walk-in Customer' });
      setCart([]);
      setCustomerName('');
      setAmountTendered('');
      setDiscount(0);
      loadProducts();
      refresh();
    } catch (err: any) { alert(err.message); }
    setBusy(false);
  };

  const [historySearch, setHistorySearch] = useState('');
  const [salesList, setSalesList] = useState<any[]>(posSales || []);

  useEffect(() => { setSalesList(posSales || []); }, [posSales]);

  const filteredSales = salesList.filter(s =>
    !historySearch || s.receipt_number?.toLowerCase().includes(historySearch.toLowerCase()) ||
    s.customer_name?.toLowerCase().includes(historySearch.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <PageHeader title="Point of Sale" subtitle="Product search, cart management, and checkout">
        <div className="flex gap-1 bg-gray-100 rounded-xl p-1">
          <button onClick={() => setActiveTab('pos')} className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${activeTab === 'pos' ? 'bg-white shadow-sm' : ''}`} style={{ color: activeTab === 'pos' ? V : TX2 }}>POS Terminal</button>
          <button onClick={() => setActiveTab('history')} className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${activeTab === 'history' ? 'bg-white shadow-sm' : ''}`} style={{ color: activeTab === 'history' ? V : TX2 }}>Sales History</button>
          <button onClick={() => setActiveTab('reports')} className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${activeTab === 'reports' ? 'bg-white shadow-sm' : ''}`} style={{ color: activeTab === 'reports' ? V : TX2 }}>Reports</button>
        </div>
      </PageHeader>

      {showReceipt && (
        <Modal title="Sale Completed" onClose={() => setShowReceipt(null)}>
          <div className="text-center space-y-3">
            <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center mx-auto animate-scale-in"><CheckCircle size={28} style={{ color: SUCCESS }} /></div>
            <div>
              <div className="text-lg font-bold" style={{ color: TX }}>Payment Successful</div>
              <div className="text-xs mt-1" style={{ color: TX2 }}>Receipt #{showReceipt.data?.receipt_number}</div>
            </div>
            <div className="border-t pt-3 space-y-1 text-sm" style={{ borderColor: BD }}>
              {showReceipt.cart?.map((item: any, i: number) => (
                <div key={i} className="flex justify-between"><span style={{ color: TX2 }}>{item.name} x{item.quantity}</span><span style={{ color: TX }}>${(item.total_price).toFixed(2)}</span></div>
              ))}
              <div className="border-t pt-1 flex justify-between font-bold" style={{ borderColor: BD }}>
                <span style={{ color: TX }}>Total</span><span style={{ color: V }}>${showReceipt.total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-xs" style={{ color: TX2 }}>
                <span>Paid via {showReceipt.payment_method}</span>
                <span>Change: ${showReceipt.change.toFixed(2)}</span>
              </div>
            </div>
            <div className="flex gap-2 justify-center">
              <PrimaryBtn icon={Printer} onClick={() => window.print()}>Print Receipt</PrimaryBtn>
              <SecondaryBtn onClick={() => setShowReceipt(null)}>Close</SecondaryBtn>
            </div>
          </div>
        </Modal>
      )}

      {activeTab === 'pos' && (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
          {/* Products Panel */}
          <Card className="lg:col-span-2" p={false}>
            <div className="p-4 border-b flex items-center gap-3" style={{ borderColor: BD }}>
              <div className="flex-1 flex items-center gap-2 border rounded-xl px-3 py-2 bg-white" style={{ borderColor: BD }}>
                <Search size={14} style={{ color: TX2 }} />
                <input placeholder="Search by name, SKU, or barcode…" value={search} onChange={e => setSearch(e.target.value)}
                  className="bg-transparent text-sm focus:outline-none flex-1" style={{ color: TX }} aria-label="Search products" />
              </div>
            </div>
            {loadingProducts ? (
              <div className="flex items-center justify-center py-16"><div className="w-6 h-6 border-2 rounded-full animate-spin" style={{ borderColor: V, borderTopColor: 'transparent' }} /></div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 p-4 max-h-[500px] overflow-y-auto">
                {filteredProducts.map((p) => (
                  <button key={p.sku} onClick={() => addToCart(p)}
                    className="text-left rounded-xl p-3 border transition-all duration-150 hover:shadow-md active:scale-[0.98]"
                    style={{ borderColor: BD }}>
                    <div className="mb-2 overflow-hidden rounded-lg border" style={{ borderColor: BD, background: 'var(--surface)' }}>
                      <ImageWithFallback
                        src={getProductImageSrc(p)}
                        alt={p.name}
                        className="h-24 w-full object-cover"
                      />
                    </div>
                    <div className="text-xs font-bold truncate mb-1" style={{ color: TX }}>{p.name}</div>
                    <div className="text-[10px] font-mono mb-2" style={{ color: TX2 }}>{p.sku}</div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold" style={{ color: V }}>${parseFloat(p.price).toFixed(2)}</span>
                      <span className="text-[10px] font-medium" style={{ color: (p.available_stock ?? p.stock) <= 0 ? ERROR : TX2 }}>
                        {(p.available_stock ?? p.stock) <= 0 ? 'Out of stock' : `${p.available_stock ?? p.stock} left`}
                      </span>
                    </div>
                  </button>
                ))}
                {!filteredProducts.length && <div className="col-span-full text-center py-8 text-sm" style={{ color: TX2 }}>No products found</div>}
              </div>
            )}
          </Card>

          {/* Cart Panel */}
          <Card p={false} className="flex flex-col">
            <div className="p-4 border-b" style={{ borderColor: BD }}>
              <h3 className="text-sm font-bold" style={{ color: TX }}>Shopping Cart</h3>
              <p className="text-xs mt-0.5" style={{ color: TX2 }}>{cart.length} item(s)</p>
            </div>
            <div className="flex-1 overflow-y-auto max-h-[300px] p-4 space-y-2">
              {!cart.length ? (
                <div className="text-center py-8 text-xs" style={{ color: TX2 }}>Cart is empty. Select products to start.</div>
              ) : cart.map((item) => (
                <div key={item.sku} className="flex items-center gap-2 rounded-xl p-2.5 border" style={{ borderColor: BD }}>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-semibold truncate" style={{ color: TX }}>{item.name}</div>
                    <div className="text-[10px] font-mono" style={{ color: TX2 }}>{item.sku}</div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => updateQty(item.sku, item.quantity - 1)} className="w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold hover:bg-gray-100" style={{ color: TX2 }}>-</button>
                    <span className="w-6 text-center text-xs font-bold" style={{ color: TX }}>{item.quantity}</span>
                    <button onClick={() => updateQty(item.sku, item.quantity + 1)} className="w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold hover:bg-gray-100" style={{ color: TX2 }}>+</button>
                  </div>
                  <span className="text-xs font-bold w-16 text-right" style={{ color: V }}>${item.total_price.toFixed(2)}</span>
                  <button onClick={() => removeFromCart(item.sku)} className="text-gray-300 hover:text-red-400 transition-colors"><X size={12} /></button>
                </div>
              ))}
            </div>

            {/* Totals */}
            <div className="p-4 border-t space-y-2" style={{ borderColor: BD }}>
              <div className="flex justify-between text-xs"><span style={{ color: TX2 }}>Subtotal</span><span style={{ color: TX }}>${subtotal.toFixed(2)}</span></div>
              <div className="flex items-center gap-2">
                <select value={discountType} onChange={e => setDiscountType(e.target.value as any)} className="text-[10px] border rounded-lg px-1.5 py-1" style={{ borderColor: BD, color: TX2 }}>
                  <option value="percentage">%</option>
                  <option value="fixed">$</option>
                </select>
                <input type="number" value={discount} onChange={e => setDiscount(parseFloat(e.target.value) || 0)} placeholder="Discount" className="flex-1 text-xs border rounded-lg px-2 py-1" style={{ borderColor: BD, color: TX }} />
                <span className="text-xs" style={{ color: TX2 }}>${discountAmt.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-xs"><span style={{ color: TX2 }}>Tax (12%)</span><span style={{ color: TX }}>${tax.toFixed(2)}</span></div>
              <div className="flex justify-between text-sm font-bold pt-1 border-t" style={{ borderColor: BD }}>
                <span style={{ color: TX }}>Total</span><span style={{ color: V }}>${total.toFixed(2)}</span>
              </div>

              <div className="pt-2 space-y-2">
                <input placeholder="Customer name (optional)" value={customerName} onChange={e => setCustomerName(e.target.value)}
                  className="w-full text-xs border rounded-xl px-3 py-2" style={{ borderColor: BD, color: TX }} />
                <div className="flex gap-2">
                  {(['Cash', 'GCash', 'Card'] as const).map(m => (
                    <button key={m} onClick={() => setPaymentMethod(m)}
                      className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold border transition-all ${paymentMethod === m ? 'text-white' : ''}`}
                      style={paymentMethod === m ? { background: V, borderColor: V } : { borderColor: BD, color: TX2 }}>
                      {m === 'Cash' ? <DollarSign size={12} /> : m === 'GCash' ? <QrCode size={12} /> : <CreditCard size={12} />}
                      {m}
                    </button>
                  ))}
                </div>
                {paymentMethod === 'Cash' && (
                  <input type="number" placeholder="Amount tendered" value={amountTendered} onChange={e => setAmountTendered(e.target.value)}
                    className="w-full text-xs border rounded-xl px-3 py-2" style={{ borderColor: BD, color: TX }} />
                )}
                {paymentMethod === 'Cash' && amountTendered && (
                  <div className="flex justify-between text-xs font-semibold">
                    <span style={{ color: change >= 0 ? SUCCESS : ERROR }}>Change</span>
                    <span style={{ color: change >= 0 ? SUCCESS : ERROR }}>${(Math.abs(change)).toFixed(2)}</span>
                  </div>
                )}
                <PrimaryBtn onClick={handleCheckout} disabled={busy || !cart.length} className="w-full justify-center btn-primary-modern">
                  {busy ? 'Processing…' : `Charge $${total.toFixed(2)}`}
                </PrimaryBtn>
              </div>
            </div>
          </Card>
        </div>
      )}

      {activeTab === 'history' && (
        <Card p={false}>
          <div className="p-4 border-b" style={{ borderColor: BD }}>
            <div className="flex items-center gap-2 border rounded-xl px-3 py-2 bg-white max-w-xs" style={{ borderColor: BD }}>
              <Search size={14} style={{ color: TX2 }} />
              <input placeholder="Search receipt or customer…" value={historySearch} onChange={e => setHistorySearch(e.target.value)}
                className="bg-transparent text-xs focus:outline-none flex-1" style={{ color: TX }} />
            </div>
          </div>
          <TableBase headers={["Receipt #", "Customer", "Items", "Total", "Payment", "Date", ""]}>
            {filteredSales.map((s: any, i: number) => (
              <TableRow key={s.id || i} last={i === filteredSales.length - 1}>
                <Td mono>{s.receipt_number}</Td>
                <td className="px-5 py-3.5 text-sm font-semibold" style={{ color: TX }}>{s.customer_name}</td>
                <TdSub>{s.item_count} item(s)</TdSub>
                <td className="px-5 py-3.5 text-sm font-bold" style={{ color: V }}>${parseFloat(s.total || 0).toFixed(2)}</td>
                <Td><StatusBadge label={s.payment_method || 'Cash'} /></Td>
                <TdSub>{s.created_at ? new Date(s.created_at).toLocaleString() : ''}</TdSub>
                <td className="px-5 py-3.5">
                  <GhostBtn icon={Eye}>View</GhostBtn>
                </td>
              </TableRow>
            ))}
          </TableBase>
        </Card>
      )}

      {activeTab === 'reports' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card>
            <SectionHead title="Daily / Monthly Sales" subtitle="Sales performance overview" />
            <div className="space-y-3 mt-2">
              <div className="flex items-center justify-between rounded-xl p-3 border" style={{ borderColor: BD }}>
                <span className="text-sm font-semibold" style={{ color: TX }}>Today's Sales</span>
                <span className="text-lg font-bold" style={{ color: V }}>${filteredSales.reduce((s: number, tx: any) => {
                  const d = tx.created_at ? new Date(tx.created_at) : null;
                  return d && new Date().toDateString() === d.toDateString() ? s + parseFloat(tx.total || 0) : s;
                }, 0).toFixed(2)}</span>
              </div>
              <div className="flex items-center justify-between rounded-xl p-3 border" style={{ borderColor: BD }}>
                <span className="text-sm font-semibold" style={{ color: TX }}>Monthly Total</span>
                <span className="text-lg font-bold" style={{ color: V }}>${filteredSales.reduce((s: number, tx: any) => {
                  const d = tx.created_at ? new Date(tx.created_at) : null;
                  return d && d.getMonth() === new Date().getMonth() && d.getFullYear() === new Date().getFullYear() ? s + parseFloat(tx.total || 0) : s;
                }, 0).toFixed(2)}</span>
              </div>
              <div className="flex items-center justify-between rounded-xl p-3 border" style={{ borderColor: BD }}>
                <span className="text-sm font-semibold" style={{ color: TX }}>Total Transactions</span>
                <span className="text-lg font-bold" style={{ color: V }}>{filteredSales.length}</span>
              </div>
            </div>
          </Card>
          <Card>
            <SectionHead title="Payment Method Breakdown" subtitle="Revenue by payment type" />
            <div className="space-y-3 mt-2">
              {(['Cash', 'GCash', 'Card'] as const).map(m => {
                const totalByMethod = filteredSales.filter((s: any) => s.payment_method === m).reduce((s: number, tx: any) => s + parseFloat(tx.total || 0), 0);
                const pct = filteredSales.length ? (totalByMethod / filteredSales.reduce((s: number, tx: any) => s + parseFloat(tx.total || 0), 0)) * 100 : 0;
                return (
                  <div key={m} className="rounded-xl p-3 border" style={{ borderColor: BD }}>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-semibold" style={{ color: TX }}>{m}</span>
                      <span className="text-xs font-bold" style={{ color: V }}>${totalByMethod.toFixed(2)}</span>
                    </div>
                    <div className="h-1.5 rounded-full" style={{ background: BD }}>
                      <div className="h-full rounded-full" style={{ width: `${pct}%`, background: V }} />
                    </div>
                    <div className="text-[10px] mt-0.5" style={{ color: TX2 }}>{pct.toFixed(1)}% of revenue</div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

function ReservationsPage({ data }: { data: ReturnType<typeof useData> }) {
  const { reservations, merchandise, refresh } = data;
  const [showModal, setShowModal] = useState(false);
  const [showDetails, setShowDetails] = useState<any>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [form, setForm] = useState({
    customer_name: '', customer_email: '', customer_phone: '',
    reservation_date: '', pickup_date: '', notes: '', items: [] as any[],
  });
  const [productSearch, setProductSearch] = useState('');
  const [busy, setBusy] = useState(false);

  const filtered = reservations.filter((r: any) => {
    const matchSearch = !search || r.reservation_number?.toLowerCase().includes(search.toLowerCase()) ||
      r.customer_name?.toLowerCase().includes(search.toLowerCase()) ||
      r.customer_phone?.includes(search);
    const matchStatus = !statusFilter || r.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const addReservationItem = (product: any) => {
    const existing = form.items.find(i => i.sku === product.sku);
    if (existing) {
      setForm(f => ({ ...f, items: f.items.map(i => i.sku === product.sku ? { ...i, quantity: i.quantity + 1, total_price: (i.quantity + 1) * i.unit_price } : i) }));
    } else {
      setForm(f => ({ ...f, items: [...f.items, { sku: product.sku, name: product.name, quantity: 1, unit_price: parseFloat(product.price), total_price: parseFloat(product.price) }] }));
    }
  };

  const updateResItemQty = (sku: string, qty: number) => {
    if (qty <= 0) { setForm(f => ({ ...f, items: f.items.filter(i => i.sku !== sku) })); return; }
    setForm(f => ({ ...f, items: f.items.map(i => i.sku === sku ? { ...i, quantity: qty, total_price: qty * i.unit_price } : i) }));
  };

  const handleCreateReservation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.customer_name) return alert('Customer name is required');
    if (!form.reservation_date) return alert('Reservation date is required');
    if (!form.items.length) return alert('At least one product is required');
    setBusy(true);
    try {
      await apiFetch('/reservations', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      setShowModal(false);
      setForm({ customer_name: '', customer_email: '', customer_phone: '', reservation_date: '', pickup_date: '', notes: '', items: [] });
      refresh();
    } catch (err: any) { alert(err.message); }
    setBusy(false);
  };

  const updateStatus = async (id: number, status: string) => {
    try {
      await apiFetch(`/reservations/${id}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      });
      if (status === 'Completed') {
        const result = await apiFetch<any>(`/reservations/${id}`);
        setShowDetails(result);
      }
      refresh();
    } catch (err: any) { alert(err.message); }
  };

  const merchForSearch = merchandise.length ? merchandise : [];

  return (
    <div className="space-y-6">
      <PageHeader title="Customer Reservations" subtitle="Manage product reservations, pickup scheduling, and status tracking">
        <PrimaryBtn icon={Plus} onClick={() => setShowModal(true)}>New Reservation</PrimaryBtn>
      </PageHeader>

      {/* Summary */}
      <div className="grid grid-cols-5 gap-3 stagger-children">
        {['Pending', 'Confirmed', 'Ready', 'Completed', 'Cancelled'].map(status => {
          const count = reservations.filter((r: any) => r.status === status).length;
          const cfg = statusCfg[status] || { bg: 'var(--surface-2)', text: TX2, dot: TX2 };
          return (
            <Card key={status} className="text-center">
              <div className="text-2xl font-bold" style={{ color: TX }}>{count}</div>
              <div className="text-xs mt-1 font-medium" style={{ color: TX2 }}>{status}</div>
              <div className="w-2 h-2 rounded-full mx-auto mt-1" style={{ background: cfg.dot }} />
            </Card>
          );
        })}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 border rounded-xl px-3 py-2 bg-white flex-1 min-w-[200px] max-w-xs" style={{ borderColor: BD }}>
          <Search size={14} style={{ color: TX2 }} />
          <input placeholder="Search by number, name, or phone…" value={search} onChange={e => setSearch(e.target.value)}
            className="bg-transparent text-xs focus:outline-none flex-1" style={{ color: TX }} />
        </div>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
          className="border rounded-xl px-3 py-2 text-xs" style={{ borderColor: BD, color: TX2 }}>
          <option value="">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Ready">Ready</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      {/* Table */}
      <Card p={false}>
        <TableBase headers={["Reservation #", "Customer", "Contact", "Date", "Pickup", "Items", "Status", ""]}>
          {filtered.map((r: any, i: number) => (
            <TableRow key={r.id || i} last={i === filtered.length - 1}>
              <Td mono>{r.reservation_number}</Td>
              <td className="px-5 py-3.5 text-sm font-semibold" style={{ color: TX }}>{r.customer_name}</td>
              <td className="px-5 py-3.5">
                <div className="text-xs" style={{ color: TX2 }}>{r.customer_phone || r.customer_email || '—'}</div>
              </td>
              <TdSub>{r.reservation_date ? new Date(r.reservation_date).toLocaleDateString() : '—'}</TdSub>
              <TdSub>{r.pickup_date ? new Date(r.pickup_date).toLocaleDateString() : '—'}</TdSub>
              <TdSub>{r.item_count || 0} item(s)</TdSub>
              <Td><StatusBadge label={r.status} /></Td>
              <td className="px-5 py-3.5">
                <div className="flex items-center gap-1">
                  <GhostBtn icon={Eye} onClick={() => { setShowDetails(r); (async () => { try { const d = await apiFetch<any>(`/reservations/${r.id}`); setShowDetails(d); } catch {} })(); }}>View</GhostBtn>
                  <button className="text-gray-400 hover:text-gray-600 transition-colors" aria-label="More options"><MoreHorizontal size={14} /></button>
                </div>
              </td>
            </TableRow>
          ))}
        </TableBase>
      </Card>

      {/* Details Modal */}
      {showDetails && (
        <Modal title={`Reservation: ${showDetails.reservation_number || showDetails.reservation_number}`} onClose={() => setShowDetails(null)}>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div><span className="text-xs font-medium" style={{ color: TX2 }}>Customer</span><div className="text-sm font-semibold mt-0.5" style={{ color: TX }}>{showDetails.customer_name}</div></div>
              <div><span className="text-xs font-medium" style={{ color: TX2 }}>Status</span><div className="mt-0.5"><StatusBadge label={showDetails.status} /></div></div>
              <div><span className="text-xs font-medium" style={{ color: TX2 }}>Reservation Date</span><div className="text-sm mt-0.5" style={{ color: TX }}>{showDetails.reservation_date ? new Date(showDetails.reservation_date).toLocaleDateString() : '—'}</div></div>
              <div><span className="text-xs font-medium" style={{ color: TX2 }}>Pickup Date</span><div className="text-sm mt-0.5" style={{ color: TX }}>{showDetails.pickup_date ? new Date(showDetails.pickup_date).toLocaleDateString() : '—'}</div></div>
            </div>
            {showDetails.items && showDetails.items.length > 0 && (
              <div>
                <span className="text-xs font-semibold" style={{ color: TX2 }}>Items</span>
                <div className="mt-1 space-y-1">
                  {showDetails.items.map((item: any, i: number) => (
                    <div key={i} className="flex justify-between text-xs rounded-lg p-2" style={{ background: BG }}>
                      <span style={{ color: TX }}>{item.name} x{item.quantity}</span>
                      <span className="font-semibold" style={{ color: V }}>${parseFloat(item.total_price || 0).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {showDetails.notes && <div><span className="text-xs font-medium" style={{ color: TX2 }}>Notes</span><div className="text-sm mt-0.5" style={{ color: TX }}>{showDetails.notes}</div></div>}
            {showDetails.status !== 'Completed' && showDetails.status !== 'Cancelled' && (
              <div className="flex flex-wrap gap-2 pt-2 border-t" style={{ borderColor: BD }}>
                {showDetails.status === 'Pending' && <PrimaryBtn size="sm" onClick={() => { updateStatus(showDetails.id, 'Confirmed'); setShowDetails(null); }}>Confirm</PrimaryBtn>}
                {showDetails.status === 'Confirmed' && <PrimaryBtn size="sm" onClick={() => { updateStatus(showDetails.id, 'Ready'); setShowDetails(null); }}>Mark Ready</PrimaryBtn>}
                {showDetails.status === 'Ready' && <PrimaryBtn size="sm" onClick={() => { updateStatus(showDetails.id, 'Completed'); setShowDetails(null); }}>Complete & Convert to Sale</PrimaryBtn>}
                <SecondaryBtn size="sm" onClick={() => { updateStatus(showDetails.id, 'Cancelled'); setShowDetails(null); }}>Cancel Reservation</SecondaryBtn>
              </div>
            )}
          </div>
        </Modal>
      )}

      {/* Create Modal */}
      {showModal && (
        <Modal title="New Reservation" onClose={() => { setShowModal(false); setProductSearch(''); }}>
          <form onSubmit={handleCreateReservation} className="space-y-4">
            <div><label className="block text-xs font-semibold mb-1" style={{ color: TX2 }}>Customer Name *</label>
              <input required value={form.customer_name} onChange={e => setForm(f => ({ ...f, customer_name: e.target.value }))} className="w-full px-3 py-2 rounded-xl border text-sm" style={{ borderColor: BD, color: TX }} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-xs font-semibold mb-1" style={{ color: TX2 }}>Email</label>
                <input type="email" value={form.customer_email} onChange={e => setForm(f => ({ ...f, customer_email: e.target.value }))} className="w-full px-3 py-2 rounded-xl border text-sm" style={{ borderColor: BD, color: TX }} /></div>
              <div><label className="block text-xs font-semibold mb-1" style={{ color: TX2 }}>Phone</label>
                <input value={form.customer_phone} onChange={e => setForm(f => ({ ...f, customer_phone: e.target.value }))} className="w-full px-3 py-2 rounded-xl border text-sm" style={{ borderColor: BD, color: TX }} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-xs font-semibold mb-1" style={{ color: TX2 }}>Reservation Date *</label>
                <input type="date" required value={form.reservation_date} onChange={e => setForm(f => ({ ...f, reservation_date: e.target.value }))} className="w-full px-3 py-2 rounded-xl border text-sm" style={{ borderColor: BD, color: TX }} /></div>
              <div><label className="block text-xs font-semibold mb-1" style={{ color: TX2 }}>Pickup Date</label>
                <input type="date" value={form.pickup_date} onChange={e => setForm(f => ({ ...f, pickup_date: e.target.value }))} className="w-full px-3 py-2 rounded-xl border text-sm" style={{ borderColor: BD, color: TX }} /></div>
            </div>

            {/* Product selection */}
            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: TX2 }}>Products *</label>
              <div className="flex items-center gap-2 border rounded-xl px-3 py-2 mb-2" style={{ borderColor: BD }}>
                <Search size={12} style={{ color: TX2 }} />
                <input placeholder="Search products to add…" value={productSearch} onChange={e => setProductSearch(e.target.value)}
                  className="bg-transparent text-xs focus:outline-none flex-1" style={{ color: TX }} />
              </div>
              {productSearch && (
                <div className="max-h-32 overflow-y-auto border rounded-xl mb-2" style={{ borderColor: BD }}>
                  {merchForSearch.filter((m: any) => m.status === 'Active' && (m.name?.toLowerCase().includes(productSearch.toLowerCase()) || m.sku?.toLowerCase().includes(productSearch.toLowerCase()))).slice(0, 5).map((m: any) => (
                    <button key={m.sku} type="button" onClick={() => { addReservationItem(m); setProductSearch(''); }}
                      className="w-full text-left px-3 py-2 text-xs hover:bg-violet-50 transition-colors flex justify-between" style={{ color: TX }}>
                      <span className="font-medium">{m.name}</span>
                      <span style={{ color: V }}>${parseFloat(m.price).toFixed(2)}</span>
                    </button>
                  ))}
                </div>
              )}
              {form.items.length > 0 && (
                <div className="space-y-1">
                  {form.items.map((item, i) => (
                    <div key={item.sku} className="flex items-center gap-2 rounded-lg p-2" style={{ background: BG }}>
                      <span className="flex-1 text-xs" style={{ color: TX }}>{item.name}</span>
                      <div className="flex items-center gap-1">
                        <button type="button" onClick={() => updateResItemQty(item.sku, item.quantity - 1)} className="w-5 h-5 rounded flex items-center justify-center text-xs hover:bg-gray-200" style={{ color: TX2 }}>-</button>
                        <span className="text-xs font-semibold w-5 text-center" style={{ color: TX }}>{item.quantity}</span>
                        <button type="button" onClick={() => updateResItemQty(item.sku, item.quantity + 1)} className="w-5 h-5 rounded flex items-center justify-center text-xs hover:bg-gray-200" style={{ color: TX2 }}>+</button>
                      </div>
                      <span className="text-xs font-semibold w-16 text-right" style={{ color: V }}>${(item.quantity * item.unit_price).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div><label className="block text-xs font-semibold mb-1" style={{ color: TX2 }}>Notes</label>
              <textarea rows={2} value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} className="w-full px-3 py-2 rounded-xl border text-sm" style={{ borderColor: BD, color: TX }} /></div>

            <button type="submit" disabled={busy} className="btn-primary-modern w-full py-2.5 rounded-xl text-sm font-bold text-white" style={{ background: busy ? 'var(--muted-foreground)' : V }}>{busy ? 'Creating…' : 'Create Reservation'}</button>
          </form>
        </Modal>
      )}
    </div>
  );
}

function PlaceholderPage({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="flex flex-col items-center justify-center h-80 gap-4">
      <div className="w-16 h-16 rounded-2xl flex items-center justify-center" style={{ background: VL }}>
        <Layers size={28} style={{ color: V }} />
      </div>
      <div className="text-center">
        <h2 className="text-lg font-bold" style={{ color: TX }}>{title}</h2>
        <p className="text-sm mt-1" style={{ color: TX2 }}>{subtitle}</p>
      </div>
    </div>
  );
}

function getProductImageSrc(product: any) {
  const explicit = product?.image_url || product?.image || product?.photo || product?.thumbnail || product?.imageUrl;
  if (explicit) {
    const value = String(explicit).trim();
    if (/^https?:\/\//i.test(value) || /^data:/i.test(value) || value.startsWith('/')) return value;
    return `/images/${value}`;
  }

  const label = `${product?.name || 'Product'} ${product?.category || ''}`.trim();
  const palette = [
    { bg: V, fg: "var(--primary-light)" },
    { bg: "var(--info)", fg: "var(--info-bg)" },
    { bg: "var(--warning)", fg: "var(--warning-bg)" },
    { bg: "var(--success)", fg: "var(--success-bg)" },
    { bg: "var(--error)", fg: "var(--error-bg)" },
  ];
  const idx = (label.length + (product?.sku?.length || 0)) % palette.length;
  const { bg, fg } = palette[idx];
  const safeLabel = String(product?.name || 'Product').replace(/[<>&"']/g, '');
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="400" height="280" viewBox="0 0 400 280">
      <rect width="400" height="280" rx="28" fill="${bg}" />
      <rect x="24" y="24" width="352" height="232" rx="24" fill="${fg}" stroke="${bg}" stroke-opacity="0.35" stroke-width="2" />
      <circle cx="124" cy="110" r="48" fill="${bg}" opacity="0.18" />
      <rect x="84" y="166" width="184" height="18" rx="9" fill="${bg}" opacity="0.34" />
      <rect x="84" y="194" width="132" height="12" rx="6" fill="${bg}" opacity="0.24" />
      <text x="84" y="132" font-size="24" font-family="Arial, sans-serif" font-weight="700" fill="${bg}">${safeLabel}</text>
    </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

// ─── MAIN APP ──────────────────────────────────────────────────────────────────
export default function App() {
  const { isAuthenticated, user, logout } = useAuth();
  const data = useData(isAuthenticated);
  const [active, setActive] = useState<NavKey>("dashboard");
  const [collapsed, setCollapsed] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [showSignOutConfirm, setShowSignOutConfirm] = useState(false);
  const profileDropdownRef = useRef<HTMLDivElement>(null);
  const profileTriggerRef = useRef<HTMLButtonElement>(null);
  const profilePortalRef = useRef<HTMLDivElement>(null);
  const [profilePos, setProfilePos] = useState<{ top: number; right: number }>({ top: 0, right: 0 });
  const isMobile = useIsMobile();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (isMobile) setCollapsed(true);
    else setCollapsed(false);
    setSidebarOpen(false);
  }, [isMobile]);

  useEffect(() => {
    if (!profileOpen && !showSignOutConfirm) return;
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      const inTrigger = profileDropdownRef.current?.contains(target);
      const inPortal = profilePortalRef.current?.contains(target);
      if (!inTrigger && !inPortal) {
        setProfileOpen(false);
        setShowSignOutConfirm(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setProfileOpen(false);
        setShowSignOutConfirm(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [profileOpen, showSignOutConfirm]);

  useEffect(() => {
    if (!profileOpen || !profileTriggerRef.current) return;
    const updatePos = () => {
      const rect = profileTriggerRef.current?.getBoundingClientRect();
      if (rect) setProfilePos({ top: rect.bottom + 8, right: window.innerWidth - rect.right });
    };
    updatePos();
    window.addEventListener("scroll", updatePos, true);
    window.addEventListener("resize", updatePos);
    return () => {
      window.removeEventListener("scroll", updatePos, true);
      window.removeEventListener("resize", updatePos);
    };
  }, [profileOpen]);

  if (!isAuthenticated) return <LoginForm />;

  const currentLabel = navGroups.flatMap(g => g.items).find(i => i.key === active)?.label ?? "Dashboard";

  // ─── NOTIFICATION STATE ────────────────────────────────────────────────────
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifLoading, setNotifLoading] = useState(false);
  const lastNotifIdRef = useRef(0);
  const prevUnreadCountRef = useRef(0);

  const fetchNotifications = useCallback(async (isPoll = false) => {
    try {
      if (isPoll && lastNotifIdRef.current > 0) {
        const result = await apiFetch<any>(`/notifications/new?sinceId=${lastNotifIdRef.current}`);
        if (result && Array.isArray(result.data) && result.data.length > 0) {
          setNotifications(prev => {
            const existingIds = new Set(prev.map((n: any) => n.id));
            const newOnes = result.data.filter((n: any) => !existingIds.has(n.id));
            if (newOnes.length === 0) return prev;
            return [...newOnes, ...prev].slice(0, 50);
          });
          setUnreadCount(result.unreadCount ?? 0);
          lastNotifIdRef.current = Math.max(lastNotifIdRef.current, ...result.data.map((n: any) => n.id));
        } else if (result && result.unreadCount !== undefined) {
          setUnreadCount(result.unreadCount);
        }
      } else {
        const result = await apiFetch<any>('/notifications?limit=50');
        if (result && Array.isArray(result.data)) {
          setNotifications(result.data);
          setUnreadCount(result.unreadCount ?? 0);
          if (result.data.length > 0) {
            lastNotifIdRef.current = Math.max(...result.data.map((n: any) => n.id));
          }
        }
      }
    } catch {
      // Silent fail for polling
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated || !getToken()) return;
    fetchNotifications(false);
    const interval = setInterval(() => fetchNotifications(true), 30000);
    return () => clearInterval(interval);
  }, [isAuthenticated, fetchNotifications]);

  const handleMarkAllRead = async () => {
    try {
      await apiFetch('/notifications/read-all', { method: 'PUT' });
      setNotifications(prev => prev.map((n: any) => ({ ...n, is_read: 1 })));
      setUnreadCount(0);
    } catch {}
  };

  const handleClearAll = async () => {
    try {
      await apiFetch('/notifications/clear-all', { method: 'DELETE' });
      setNotifications([]);
      setUnreadCount(0);
    } catch {}
  };

  const handleNotificationClick = async (n: any) => {
    if (!n.is_read) {
      try {
        await apiFetch(`/notifications/${n.id}/read`, { method: 'PUT' });
        setNotifications(prev => prev.map((item: any) => item.id === n.id ? { ...item, is_read: 1 } : item));
        setUnreadCount(prev => Math.max(0, prev - 1));
      } catch {}
    }
    if (n.related_page) {
      setActive(n.related_page as NavKey);
    }
    setNotifOpen(false);
  };

  const getIconComponent = (iconName: string) => {
    const map: Record<string, React.ComponentType<any>> = { AlertTriangle, CheckCircle, Truck, Brain, Package, DollarSign, Star, FileText, UserPlus, ShieldCheck, Download, Bell, Users, ClipboardList, ShoppingBag, Activity };
    return map[iconName] || Bell;
  };

  const formatNotifTime = (dateStr: string) => {
    if (!dateStr) return '';
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins} min ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs} hour${hrs > 1 ? 's' : ''} ago`;
    const days = Math.floor(hrs / 24);
    return `${days} day${days > 1 ? 's' : ''} ago`;
  };

  const hasUnread = unreadCount > 0;

  useEffect(() => {
    prevUnreadCountRef.current = unreadCount;
  }, [unreadCount]);

  const renderPage = () => {
    switch (active) {
      case "dashboard": return <DashboardPage data={data} />;
      case "pos": return <PosPage data={data} />;
      case "reservations": return <ReservationsPage data={data} />;
      case "sales": return <SalesPage data={data} />;
      case "inventory": return <InventoryPage data={data} />;
      case "suppliers": return <SuppliersPage data={data} />;
      case "evaluation": return <EvaluationPage data={data} />;
      case "purchase-orders": return <PurchaseOrdersPage data={data} />;
      case "reports": return <ReportsPage data={data} />;
      case "kpi": return <KpiPage data={data} />;
      case "bi": return <BiPage data={data} />;
      case "users": return <UsersPage data={data} />;
      case "audit": return <AuditPage data={data} />;
      case "settings": return <SettingsPage data={data} />;
      case "profile": return <ProfilePage />;
      default: return <DashboardPage data={data} />;
    }
  };

  const sidebarContent = (
    <>
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 pt-5 pb-5">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: "linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)", boxShadow: "0 4px 12px var(--primary-20)" }}>
          <Boxes size={18} className="text-white" />
        </div>
        {!collapsed && (
          <div className="animate-fade-in">
            <div className="text-sm font-bold text-white leading-tight">MerchandiseMS</div>
            <div className="text-[10px] text-gray-500 leading-tight mt-0.5">SME Edition · v2.1</div>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-4 px-2.5 space-y-5 custom-scrollbar" aria-label="Main navigation">
        {navGroups.map((group) => (
          <div key={group.label}>
            {!collapsed && (
              <div className="text-[10px] font-bold uppercase tracking-widest px-3 mb-2" style={{ color: "var(--muted-foreground)" }}>
                {group.label}
              </div>
            )}
            <div className="space-y-0.5">
              {group.items.map(({ key, icon: Icon, label, badge }) => {
                const isActive = active === key;
                return (
                  <button key={key} onClick={() => { setActive(key); if (isMobile) setSidebarOpen(false); }}
                    aria-current={isActive ? "page" : undefined}
                    className={cx("sidebar-item relative w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-left group",
                      isActive && "active"
                    )}
                    style={{
                      background: isActive ? `linear-gradient(135deg, ${V20} 0%, ${V10} 100%)` : "transparent",
                      color: isActive ? "#fff" : "var(--muted-foreground)",
                    }}>
                    {isActive && (
                      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full" style={{ background: "linear-gradient(180deg, var(--accent), var(--primary))" }} />
                    )}
                    <Icon size={16} style={{ color: isActive ? "#fff" : "var(--muted-foreground)", flexShrink: 0 }} />
                    {!collapsed && (
                      <>
                        <span className="flex-1 text-[13px] font-medium"
                          style={{ color: isActive ? "#fff" : "var(--muted-foreground)" }}>{label}</span>
                        {badge && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full"
                            style={{ background: isActive ? `${V40}` : "var(--surface-2)", color: isActive ? "#fff" : "var(--muted-foreground)" }}>
                            {badge}
                          </span>
                        )}
                      </>
                    )}
                    {collapsed && (
                      <div className="pointer-events-none absolute left-full ml-3 z-50 px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-all duration-200"
                        style={{ background: "var(--sidebar-color)", color: "#fff", boxShadow: "0 4px 16px rgba(0,0,0,0.4)", border: "1px solid var(--sidebar-border)" }}>
                        {label}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Collapse toggle */}
      {!isMobile && (
        <div className="p-2.5">
          <button onClick={() => setCollapsed(!collapsed)}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-medium transition-all duration-200"
            style={{ color: "var(--muted-foreground)" }}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
            {collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
          </button>
        </div>
      )}
    </>
  );

  return (
    <ThemeTransition>
    <AuroraBackground />
    <div className="flex h-screen overflow-hidden" style={{ background: BG, fontFamily: "'Inter', sans-serif" }}>
      {/* Skip to content link */}
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:z-[100] focus:top-2 focus:left-2 focus:bg-violet-600 focus:text-white focus:px-4 focus:py-2 focus:rounded-xl focus:font-semibold">
        Skip to content
      </a>

      {/* ── SIDEBAR (Desktop) ── */}
      {!isMobile && (
        <aside className="flex flex-col h-full shrink-0"
          style={{
            width: collapsed ? 68 : 240,
            background: "var(--sidebar-color)",
            boxShadow: "none",
            transition: "width 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
          }}>
          {sidebarContent}
        </aside>
      )}

      {/* ── SIDEBAR (Mobile overlay) ── */}
      {isMobile && sidebarOpen && (
        <>
          <div className="fixed inset-0 z-40 animate-fade-in" style={{ background: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)" }} onClick={() => setSidebarOpen(false)} aria-hidden="true" />
          <aside className="fixed inset-y-0 left-0 z-50 flex flex-col w-[260px] animate-slide-in-right"
            style={{ background: SB, boxShadow: "4px 0 24px rgba(0,0,0,0.3)" }}>
            <div className="flex items-center justify-end p-2">
              <button onClick={() => setSidebarOpen(false)} className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-700 transition-colors" aria-label="Close sidebar">
                <X size={18} />
              </button>
            </div>
            {sidebarContent}
          </aside>
        </>
      )}

      {/* ── MAIN ── */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">

        {/* Top Nav */}
        <header className="h-16 shrink-0 flex items-center gap-2 md:gap-4 px-3 md:px-6 bg-white"
          style={{ borderBottom: `1px solid ${BD}`, boxShadow: "0 1px 3px rgba(0,0,0,0.03)" }}>

          {/* Mobile hamburger */}
          {isMobile && (
            <button onClick={() => setSidebarOpen(true)} className="p-2 -ml-1 rounded-lg hover:bg-gray-100 transition-colors" aria-label="Open navigation menu">
              <LayoutDashboard size={20} style={{ color: TX }} />
            </button>
          )}

          {/* Breadcrumb */}
          <div className="hidden sm:flex items-center gap-2 text-sm shrink-0">
            <span style={{ color: TX2 }}>MerchandiseMS</span>
            <ChevronRight size={14} style={{ color: BD }} />
            <span className="font-semibold" style={{ color: TX }}>{currentLabel}</span>
          </div>
          {isMobile && (
            <span className="text-sm font-semibold truncate" style={{ color: TX }}>{currentLabel}</span>
          )}

          {/* Search */}
          <div className="hidden md:flex items-center gap-2 rounded-xl border px-3 py-2 ml-4 flex-1 max-w-sm input-modern"
            style={{ background: BG, borderColor: BD }}>
            <Search size={14} style={{ color: TX2 }} />
            <input placeholder="Search anything… (⌘K)"
              className="bg-transparent text-sm focus:outline-none flex-1" style={{ color: TX }} aria-label="Search" />
          </div>

          <div className="ml-auto flex items-center gap-1 md:gap-2">
            {/* Live indicator */}
            <div className="hidden md:flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full"
              style={{ background: "var(--success-bg)", color: SUCCESS, border: "1px solid var(--success-border)" }}>
              <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: SUCCESS }} />
              Live
            </div>

            {/* Notifications */}
            <NotificationBell
              notifications={notifications}
              unreadCount={unreadCount}
              notifLoading={notifLoading}
              notifOpen={notifOpen}
              setNotifOpen={(v) => { setNotifOpen(v); setProfileOpen(false); }}
              setActive={setActive}
              handleMarkAllRead={handleMarkAllRead}
              handleClearAll={handleClearAll}
              handleNotificationClick={handleNotificationClick}
              prevUnreadCount={prevUnreadCountRef.current}
            />

            {/* Profile */}
            <div className="relative" ref={profileDropdownRef}>
              <button ref={profileTriggerRef} onClick={() => { setProfileOpen(!profileOpen); setNotifOpen(false); setShowSignOutConfirm(false); }}
                aria-expanded={profileOpen}
                aria-haspopup="true"
                aria-label="User menu"
                className="flex items-center gap-2.5 pl-2 md:pl-3 md:ml-1 transition-all rounded-xl hover:bg-gray-50 pr-2 py-1.5"
                style={{ borderLeft: isMobile ? "none" : `1px solid ${BD}` }}>
                <div className="relative shrink-0" style={{ width: 32, height: 32 }}>
                  <UserAvatar avatarUrl={user?.avatar_url} name={user?.name || "Admin"} size={32} />
                  <UserAvatarFallback name={user?.name || "Admin"} size={32} className={user?.avatar_url ? 'hidden' : ''} />
                </div>
                <div className="hidden md:block text-left">
                  <div className="text-xs font-bold" style={{ color: TX }}>{user?.name || "Admin"}</div>
                  <div className="text-[10px]" style={{ color: TX2 }}>{user?.role || "Administrator"}</div>
                </div>
                <ChevronDown size={12} style={{ color: TX2, transition: "transform 0.2s", transform: profileOpen ? "rotate(180deg)" : "rotate(0deg)" }} />
              </button>

              {createPortal(
                <div ref={profilePortalRef}
                  className="w-56 z-[10000] origin-top-right"
                  style={{
                    position: "fixed",
                    top: profilePos.top,
                    right: profilePos.right,
                    opacity: profileOpen ? 1 : 0,
                    transform: profileOpen ? "scale(1) translateY(0)" : "scale(0.95) translateY(-4px)",
                    pointerEvents: profileOpen ? "auto" : "none",
                    transition: "opacity 0.15s ease, transform 0.15s ease",
                  }}>
                  <div className="bg-white rounded-2xl border shadow-2xl overflow-hidden"
                    style={{ borderColor: BD }}
                    role="menu" aria-label="User menu">
                    <div className="px-4 py-3.5" style={{ borderBottom: `1px solid ${BD}`, background: "linear-gradient(135deg, var(--primary-lighter) 0%, var(--primary-light) 100%)" }}>
                      <div className="text-sm font-bold" style={{ color: TX }}>{user?.name || "Admin"}</div>
                      <div className="text-xs mt-0.5" style={{ color: TX2 }}>{user?.email || "admin@example.com"}</div>
                    </div>
                    <button role="menuitem" tabIndex={0} onClick={() => { setProfileOpen(false); setActive("profile"); }}
                      className="dropdown-item w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-left transition-colors hover:bg-gray-50 focus:bg-gray-50 focus:outline-none"
                      style={{ color: TX }}>
                      <UserCog size={14} style={{ color: TX2 }} />
                      Profile Settings
                    </button>
                    <div style={{ borderTop: `1px solid ${BD}` }}>
                      {!showSignOutConfirm ? (
                        <button role="menuitem" tabIndex={0} onClick={() => setShowSignOutConfirm(true)}
                          className="dropdown-item w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-left transition-colors hover:bg-gray-50 focus:bg-gray-50 focus:outline-none"
                          style={{ color: ERROR }}>
                          <LogOut size={14} />
                          Sign Out
                        </button>
                      ) : (
                        <div className="px-4 py-3">
                          <div className="text-xs font-medium mb-2.5" style={{ color: TX }}>Are you sure you want to sign out?</div>
                          <div className="flex items-center gap-2">
                            <button onClick={() => { setShowSignOutConfirm(false); }}
                              className="flex-1 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-1"
                              style={{ borderColor: BD, color: TX2 }}>
                              Cancel
                            </button>
                            <button onClick={() => { setShowSignOutConfirm(false); setProfileOpen(false); logout(); }}
                              className="flex-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-white transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-1"
                              style={{ background: ERROR }}>
                              Sign Out
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>,
                document.body
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main id="main-content" className="flex-1 overflow-y-auto p-4 md:p-6 custom-scrollbar"
          onClick={() => { setNotifOpen(false); setProfileOpen(false); }}>
          <PageTransition pageKey={active}>
            {renderPage()}
          </PageTransition>
        </main>
      </div>
    </div>
    </ThemeTransition>
  );
}
