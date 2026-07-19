import { useState, useMemo, useEffect } from "react";
import {
  DollarSign, ShoppingCart, TrendingUp, Package, Clock,
  Search, Filter, ChevronDown, ArrowUpRight, ArrowDownRight, Receipt,
  CreditCard, Zap, ArrowRight, Sparkles,
} from "lucide-react";

const TX = "var(--foreground)";
const TX2 = "var(--muted-foreground)";
const BD = "var(--border)";
const V = "var(--primary)";
const VL = "var(--primary-light)";
const VLR = "var(--primary-lighter)";
const SUCCESS = "var(--success)";
const WARNING = "var(--warning)";
const ERROR = "var(--error)";
const INFO = "var(--info)";

interface Props {
  data: { posProducts: any[]; posSales: any[]; refresh: () => void };
  user: any;
  onAddToPos?: (product: any) => void;
}

function AnimatedNumber({ value, prefix = "" }: { value: number; prefix?: string }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    if (value === 0) { setDisplay(0); return; }
    const duration = 800;
    const steps = 30;
    const increment = value / steps;
    let current = 0;
    let step = 0;
    const timer = setInterval(() => {
      step++;
      current = Math.min(Math.round(increment * step), value);
      setDisplay(current);
      if (step >= steps) clearInterval(timer);
    }, duration / steps);
    return () => clearInterval(timer);
  }, [value]);
  return <>{prefix}{display.toLocaleString()}</>;
}

export default function UserDashboard({ data, user, onAddToPos }: Props) {
  const { posProducts, posSales } = data;

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showFilters, setShowFilters] = useState(false);

  const categories = useMemo(() =>
    ["All", ...Array.from(new Set(posProducts.map((p: any) => p.category).filter(Boolean)))],
    [posProducts]
  );

  const filteredProducts = useMemo(() => posProducts.filter((p: any) => {
    const matchSearch = !search ||
      p.name?.toLowerCase().includes(search.toLowerCase()) ||
      p.sku?.toLowerCase().includes(search.toLowerCase());
    const matchCategory = categoryFilter === "All" || p.category === categoryFilter;
    const stock = p.available_stock ?? p.stock ?? 0;
    const matchStatus = statusFilter === "All" ||
      (statusFilter === "In Stock" && stock >= 20) ||
      (statusFilter === "Low Stock" && stock > 0 && stock < 20) ||
      (statusFilter === "Out of Stock" && stock <= 0);
    return matchSearch && matchCategory && matchStatus;
  }), [posProducts, search, categoryFilter, statusFilter]);

  const today = new Date().toISOString().slice(0, 10);
  const todaySales = posSales.filter((s: any) => s.created_at?.startsWith(today));
  const todayRevenue = todaySales.reduce((sum: number, s: any) => sum + (parseFloat(s.total) || 0), 0);
  const todayOrders = todaySales.length;
  const availableProducts = posProducts.filter((p: any) => (p.available_stock ?? p.stock ?? 0) > 0).length;
  const myTransactionsToday = todaySales.length;

  const prevDay = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  const prevDaySales = posSales.filter((s: any) => s.created_at?.startsWith(prevDay));
  const prevRevenue = prevDaySales.reduce((sum: number, s: any) => sum + (parseFloat(s.total) || 0), 0);
  const revenueTrend = prevRevenue > 0 ? ((todayRevenue - prevRevenue) / prevRevenue * 100) : 0;
  const ordersTrend = prevDaySales.length > 0 ? ((todayOrders - prevDaySales.length) / prevDaySales.length * 100) : 0;

  const kpiCards = [
    {
      label: "Today's Sales", value: todaySales.length, numericValue: todaySales.length, icon: ShoppingCart,
      iconBg: VL, iconColor: V, color: V,
      trend: ordersTrend, trendLabel: "vs yesterday",
    },
    {
      label: "Today's Revenue", value: todayRevenue, displayValue: `$${todayRevenue.toFixed(2)}`, icon: DollarSign,
      iconBg: "var(--success-bg)", iconColor: SUCCESS, color: SUCCESS,
      trend: revenueTrend, trendLabel: "vs yesterday", prefix: "$",
      isMoney: true,
    },
    {
      label: "Available Products", value: availableProducts, numericValue: availableProducts, icon: Package,
      iconBg: "var(--info-bg)", iconColor: INFO, color: INFO,
      trend: null, trendLabel: `${posProducts.length} total`,
    },
    {
      label: "My Transactions Today", value: myTransactionsToday, numericValue: myTransactionsToday, icon: Receipt,
      iconBg: "var(--warning-bg)", iconColor: WARNING, color: WARNING,
      trend: null, trendLabel: "today",
    },
  ];

  const recentSales = useMemo(() =>
    posSales.filter(() => true).slice(-8).reverse(),
    [posSales, user]
  );

  return (
    <div className="space-y-6">

      {/* ─── Welcome Hero Card ────────────────────────────────────────────────── */}
      <div className="welcome-banner rounded-2xl px-6 py-8 md:px-10 lg:px-12 relative overflow-hidden animate-fade-in-up">
        <div className="absolute inset-0 opacity-[0.05]"
          style={{ backgroundImage: "radial-gradient(circle at 20% 50%, white 1px, transparent 1px), radial-gradient(circle at 80% 20%, white 1px, transparent 1px)", backgroundSize: "32px 32px" }} />
        <div className="absolute top-0 right-0 w-72 h-72 opacity-10"
          style={{ background: "radial-gradient(circle, white 0%, transparent 70%)", transform: "translate(25%, -30%)" }} />
        <div className="absolute bottom-0 left-0 w-48 h-48 opacity-5"
          style={{ background: "radial-gradient(circle, white 0%, transparent 70%)", transform: "translate(-20%, 30%)" }} />
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Sparkles size={14} className="text-violet-200" />
              <p className="text-violet-200 text-[11px] font-bold uppercase tracking-wider">
                Good {new Date().getHours() < 12 ? "morning" : new Date().getHours() < 18 ? "afternoon" : "evening"}
              </p>
            </div>
            <h1 className="text-white text-xl md:text-2xl lg:text-[26px] font-extrabold mb-1.5 tracking-tight">
              Welcome back, {user?.name?.split(" ")[0] || "User"}!
            </h1>
            <p className="text-violet-200 text-[13px] max-w-md leading-relaxed">
              Process sales, manage products, and track your performance from one place.
            </p>
          </div>
          <div className="hidden lg:flex items-center gap-3">
            <div className="text-center bg-white/10 rounded-2xl px-6 py-4 backdrop-blur-sm border border-white/10">
              <div className="flex items-center gap-1.5 text-violet-200 text-[10px] mb-1.5 justify-center font-bold uppercase tracking-wider">
                <Clock size={11} /> Shift Status
              </div>
              <div className="flex items-center gap-1.5 text-white text-sm font-bold justify-center">
                <div className="w-2 h-2 rounded-full animate-pulse" style={{ background: "#4ADE80" }} />
                On Duty
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ─── KPI Summary Cards ───────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 stagger-children">
        {kpiCards.map((k) => (
          <div key={k.label}
            className="stat-card-glow kpi-accent rounded-2xl p-4 md:p-5 border transition-all duration-300 cursor-default card-hover group"
            style={{ borderColor: BD, background: "var(--card)", "--kpi-color": k.color } as any}>
            <div className="flex items-center gap-2.5 mb-3.5">
              <div className="w-9 h-9 md:w-10 md:h-10 rounded-xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110" style={{ background: k.iconBg }}>
                <k.icon size={17} style={{ color: k.iconColor }} />
              </div>
              <span className="text-[10px] md:text-[11px] font-bold uppercase tracking-wider leading-tight" style={{ color: TX2 }}>{k.label}</span>
            </div>
            <div className="text-xl md:text-2xl lg:text-3xl font-extrabold mb-1 animate-count-up tracking-tight" style={{ color: TX }}>
              {k.isMoney ? (
                <AnimatedNumber value={k.value as number} prefix="$" />
              ) : (
                <AnimatedNumber value={k.numericValue ?? (k.value as number)} />
              )}
            </div>
            {k.trend !== null ? (
              <div className="flex items-center gap-1 text-[10px] md:text-[11px] font-bold"
                style={{ color: k.trend >= 0 ? SUCCESS : ERROR }}>
                {k.trend >= 0 ? <ArrowUpRight size={11} /> : <ArrowDownRight size={11} />}
                {k.trend >= 0 ? "+" : ""}{k.trend.toFixed(1)}%
                <span style={{ color: TX2, fontWeight: 500 }}> {k.trendLabel}</span>
              </div>
            ) : (
              <div className="text-[10px] md:text-[11px] font-medium" style={{ color: TX2 }}>{k.trendLabel}</div>
            )}
          </div>
        ))}
      </div>

      {/* ─── Product Search Section ──────────────────────────────────────── */}
      <div className="rounded-2xl border overflow-hidden card-hover animate-fade-in-up" style={{ borderColor: BD, background: "var(--card)" }}>
        <div className="p-5 pb-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold tracking-tight" style={{ color: TX }}>Product Search</h3>
              <p className="text-[11px] mt-0.5" style={{ color: TX2 }}>Find products and add to POS</p>
            </div>
            <button onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-[11px] font-bold transition-all duration-200 hover:shadow-sm"
              style={{ color: TX2, border: `1px solid ${BD}`, background: "var(--input-background)" }}>
              <Filter size={12} /> Filters
              <ChevronDown size={12} style={{ transform: showFilters ? "rotate(180deg)" : "rotate(0)", transition: "transform 0.2s" }} />
            </button>
          </div>

          <div className="relative mb-3">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: TX2 }} />
            <input placeholder="Search by name or SKU..."
              value={search} onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-xl border text-sm focus:outline-none input-modern font-medium"
              style={{ borderColor: BD, color: TX, background: "var(--input-background)" }} />
          </div>

          {showFilters && (
            <div className="flex flex-col sm:flex-row gap-3 animate-fade-in-up">
              <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none flex-1 font-medium"
                style={{ borderColor: BD, color: TX, background: "var(--input-background)" }}>
                {categories.map(c => <option key={c}>{c}</option>)}
              </select>
              <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none flex-1 font-medium"
                style={{ borderColor: BD, color: TX, background: "var(--input-background)" }}>
                <option>All</option>
                <option>In Stock</option>
                <option>Low Stock</option>
                <option>Out of Stock</option>
              </select>
            </div>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="table-header-premium" style={{ borderBottom: `1px solid ${BD}` }}>
                <th className="px-5 py-3.5 text-left text-[10px] md:text-[11px] font-bold uppercase tracking-wider" style={{ color: TX2 }}>Product</th>
                <th className="px-5 py-3.5 text-left text-[10px] md:text-[11px] font-bold uppercase tracking-wider hidden sm:table-cell" style={{ color: TX2 }}>Category</th>
                <th className="px-5 py-3.5 text-right text-[10px] md:text-[11px] font-bold uppercase tracking-wider" style={{ color: TX2 }}>Price</th>
                <th className="px-5 py-3.5 text-right text-[10px] md:text-[11px] font-bold uppercase tracking-wider hidden md:table-cell" style={{ color: TX2 }}>Stock</th>
                <th className="px-5 py-3.5 text-center text-[10px] md:text-[11px] font-bold uppercase tracking-wider" style={{ color: TX2 }}>Status</th>
                <th className="px-5 py-3.5 text-center text-[10px] md:text-[11px] font-bold uppercase tracking-wider" style={{ color: TX2 }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center empty-state-premium">
                    <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-3" style={{ background: VLR }}>
                      <Package size={24} style={{ color: V, opacity: 0.4 }} />
                    </div>
                    <p className="text-sm font-bold" style={{ color: TX2 }}>No products found</p>
                    <p className="text-[11px] mt-1" style={{ color: TX2 }}>Try adjusting your search or filters</p>
                  </td>
                </tr>
              ) : filteredProducts.slice(0, 10).map((product: any, i: number) => {
                const stock = product.available_stock ?? product.stock ?? 0;
                const stockStatus = stock <= 0 ? "Out of Stock" : stock < 20 ? "Low Stock" : "In Stock";
                const stockColor = stock <= 0 ? ERROR : stock < 20 ? WARNING : SUCCESS;
                const stockBg = stock <= 0 ? "var(--error-bg)" : stock < 20 ? "var(--warning-bg)" : "var(--success-bg)";

                return (
                  <tr key={product.sku || i} className="table-row-modern transition-all duration-150"
                    style={{ borderBottom: i < Math.min(filteredProducts.length, 10) - 1 ? `1px solid ${BD}` : undefined }}>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-xs font-bold overflow-hidden"
                          style={{ background: VL, color: V }}>
                          {product.image ? (
                            <img src={product.image} alt={product.name} className="w-10 h-10 rounded-xl object-cover" />
                          ) : (
                            product.name?.charAt(0) || "P"
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-bold truncate max-w-[160px] md:max-w-[200px]" style={{ color: TX }}>{product.name}</div>
                          <div className="text-[10px] font-mono mt-0.5" style={{ color: TX2 }}>{product.sku}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 hidden sm:table-cell">
                      <span className="text-[11px] font-semibold" style={{ color: TX2 }}>{product.category || "—"}</span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <span className="text-sm font-extrabold" style={{ color: V }}>${parseFloat(product.price).toFixed(2)}</span>
                    </td>
                    <td className="px-5 py-3.5 text-right hidden md:table-cell">
                      <span className="text-sm font-bold" style={{ color: TX }}>{stock}</span>
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <span className="text-[10px] font-bold px-2.5 py-1 rounded-full"
                        style={{ background: stockBg, color: stockColor }}>
                        {stockStatus}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <button onClick={() => onAddToPos?.(product)}
                        disabled={stock <= 0}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-[11px] font-bold text-white transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed hover:shadow-md btn-ripple"
                        style={{ background: V }}>
                        <CreditCard size={11} /> Add to POS
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filteredProducts.length > 10 && (
          <div className="px-5 py-3.5 flex items-center justify-between border-t" style={{ borderColor: BD }}>
            <span className="text-[11px] font-medium" style={{ color: TX2 }}>Showing 10 of {filteredProducts.length} products</span>
            <button onClick={() => (window as any).__userSetActive?.("products")}
              className="flex items-center gap-1 text-[11px] font-bold transition-colors hover:underline" style={{ color: V }}>
              View all <ArrowRight size={11} />
            </button>
          </div>
        )}
      </div>

      {/* ─── Recent Transactions ─────────────────────────────────────────── */}
      <div className="rounded-2xl border overflow-hidden card-hover animate-fade-in-up" style={{ borderColor: BD, background: "var(--card)" }}>
        <div className="p-5 pb-3 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold tracking-tight" style={{ color: TX }}>Recent Transactions</h3>
            <p className="text-[11px] mt-0.5" style={{ color: TX2 }}>Latest sales activity</p>
          </div>
          <button onClick={() => (window as any).__userSetActive?.("transactions")}
            className="flex items-center gap-1 text-[11px] font-bold transition-colors hover:underline" style={{ color: V }}>
            View All <ArrowRight size={11} />
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="table-header-premium" style={{ borderBottom: `1px solid ${BD}` }}>
                <th className="px-5 py-3.5 text-left text-[10px] md:text-[11px] font-bold uppercase tracking-wider" style={{ color: TX2 }}>Transaction No.</th>
                <th className="px-5 py-3.5 text-left text-[10px] md:text-[11px] font-bold uppercase tracking-wider hidden sm:table-cell" style={{ color: TX2 }}>Customer</th>
                <th className="px-5 py-3.5 text-left text-[10px] md:text-[11px] font-bold uppercase tracking-wider hidden md:table-cell" style={{ color: TX2 }}>Payment</th>
                <th className="px-5 py-3.5 text-right text-[10px] md:text-[11px] font-bold uppercase tracking-wider" style={{ color: TX2 }}>Total</th>
                <th className="px-5 py-3.5 text-left text-[10px] md:text-[11px] font-bold uppercase tracking-wider" style={{ color: TX2 }}>Date</th>
              </tr>
            </thead>
            <tbody>
              {recentSales.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center empty-state-premium">
                    <div className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-3" style={{ background: VLR }}>
                      <Receipt size={20} style={{ color: V, opacity: 0.4 }} />
                    </div>
                    <p className="text-sm font-bold" style={{ color: TX2 }}>No transactions yet</p>
                    <p className="text-[11px] mt-1" style={{ color: TX2 }}>Complete your first sale to see it here</p>
                  </td>
                </tr>
              ) : recentSales.map((sale: any, i: number) => (
                <tr key={sale.id || i} className="table-row-modern transition-all duration-150"
                  style={{ borderBottom: i < recentSales.length - 1 ? `1px solid ${BD}` : undefined }}>
                  <td className="px-5 py-3.5 text-xs font-mono font-bold" style={{ color: TX }}>{sale.receipt_number}</td>
                  <td className="px-5 py-3.5 text-[13px] font-semibold hidden sm:table-cell" style={{ color: TX }}>{sale.customer_name || "Walk-in"}</td>
                  <td className="px-5 py-3.5 hidden md:table-cell">
                    <span className="text-[10px] font-bold px-2.5 py-1 rounded-full"
                      style={{ background: "var(--surface)", color: TX2 }}>
                      {sale.payment_method}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-sm font-extrabold text-right" style={{ color: V }}>
                    ${parseFloat(sale.total).toFixed(2)}
                  </td>
                  <td className="px-5 py-3.5 text-[11px] font-medium" style={{ color: TX2 }}>
                    {sale.created_at ? new Date(sale.created_at).toLocaleString() : ""}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
