import { useState, useMemo } from "react";
import { Search, Package, Filter, CreditCard, ChevronDown, Grid, List } from "lucide-react";

const TX = "var(--foreground)";
const TX2 = "var(--muted-foreground)";
const BD = "var(--border)";
const V = "var(--primary)";
const VL = "var(--primary-light)";
const SUCCESS = "var(--success)";
const WARNING = "var(--warning)";
const ERROR = "var(--error)";

interface Props {
  data: { posProducts: any[] };
  onAddToPos?: (product: any) => void;
}

export default function UserProducts({ data, onAddToPos }: Props) {
  const { posProducts } = data;
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");

  const categories = useMemo(() =>
    ["All", ...Array.from(new Set(posProducts.map((p: any) => p.category).filter(Boolean)))],
    [posProducts]
  );

  const filtered = useMemo(() => posProducts.filter((p: any) => {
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

  const stats = useMemo(() => {
    const inStock = posProducts.filter((p: any) => (p.available_stock ?? p.stock ?? 0) >= 20).length;
    const lowStock = posProducts.filter((p: any) => { const s = p.available_stock ?? p.stock ?? 0; return s > 0 && s < 20; }).length;
    const outOfStock = posProducts.filter((p: any) => (p.available_stock ?? p.stock ?? 0) <= 0).length;
    return { total: posProducts.length, inStock, lowStock, outOfStock };
  }, [posProducts]);

  return (
    <div className="space-y-6 animate-fade-in-up">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold" style={{ color: TX }}>Products</h1>
          <p className="text-[11px] mt-0.5" style={{ color: TX2 }}>Browse product catalog and check stock availability</p>
        </div>
        <div className="flex gap-1 p-1 rounded-xl" style={{ background: "var(--surface)" }}>
          <button onClick={() => setViewMode("table")}
            className="w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-200"
            style={{ background: viewMode === "table" ? V : "transparent", color: viewMode === "table" ? "#fff" : TX2 }}>
            <List size={14} />
          </button>
          <button onClick={() => setViewMode("grid")}
            className="w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-200"
            style={{ background: viewMode === "grid" ? V : "transparent", color: viewMode === "grid" ? "#fff" : TX2 }}>
            <Grid size={14} />
          </button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 stagger-children">
        {[
          { label: "Total Products", value: stats.total, color: TX, bg: "var(--surface)", iconColor: TX2 },
          { label: "In Stock", value: stats.inStock, color: SUCCESS, bg: "var(--success-bg)", iconColor: SUCCESS },
          { label: "Low Stock", value: stats.lowStock, color: WARNING, bg: "var(--warning-bg)", iconColor: WARNING },
          { label: "Out of Stock", value: stats.outOfStock, color: ERROR, bg: "var(--error-bg)", iconColor: ERROR },
        ].map(s => (
          <div key={s.label} className="stat-card-glow kpi-accent rounded-xl p-4 border flex items-center gap-3 card-hover"
            style={{ borderColor: BD, background: "var(--card)", "--kpi-color": s.color } as any}>
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: s.bg }}>
              <Package size={16} style={{ color: s.iconColor }} />
            </div>
            <div>
              <div className="text-xl font-extrabold" style={{ color: s.color }}>{s.value}</div>
              <div className="text-[10px] font-semibold" style={{ color: TX2 }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Search & Filters */}
      <div className="rounded-2xl border overflow-hidden" style={{ borderColor: BD, background: "var(--card)" }}>
        <div className="p-5">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: TX2 }} />
              <input placeholder="Search by name or SKU..."
                value={search} onChange={e => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl border text-sm font-medium focus:outline-none input-modern"
                style={{ borderColor: BD, color: TX, background: "var(--input-background)" }} />
            </div>
            <button onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-1.5 px-4 py-3 rounded-xl text-[11px] font-bold border transition-all duration-200 hover:shadow-sm"
              style={{ borderColor: BD, color: TX2, background: "var(--input-background)" }}>
              <Filter size={12} /> Filters
              <ChevronDown size={12} style={{ transform: showFilters ? "rotate(180deg)" : "rotate(0)", transition: "transform 0.2s" }} />
            </button>
          </div>

          {showFilters && (
            <div className="flex flex-col sm:flex-row gap-3 mt-3 animate-fade-in-up">
              <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl border text-sm font-medium focus:outline-none flex-1"
                style={{ borderColor: BD, color: TX, background: "var(--input-background)" }}>
                {categories.map(c => <option key={c}>{c}</option>)}
              </select>
              <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl border text-sm font-medium focus:outline-none flex-1"
                style={{ borderColor: BD, color: TX, background: "var(--input-background)" }}>
                <option>All</option>
                <option>In Stock</option>
                <option>Low Stock</option>
                <option>Out of Stock</option>
              </select>
            </div>
          )}
        </div>

        {/* Table View */}
        {viewMode === "table" ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="table-header-premium" style={{ borderBottom: `1px solid ${BD}` }}>
                  <th className="px-5 py-3.5 text-left text-[11px] font-bold uppercase tracking-wider" style={{ color: TX2 }}>Product</th>
                  <th className="px-5 py-3.5 text-left text-[11px] font-bold uppercase tracking-wider hidden sm:table-cell" style={{ color: TX2 }}>Category</th>
                  <th className="px-5 py-3.5 text-right text-[11px] font-bold uppercase tracking-wider" style={{ color: TX2 }}>Price</th>
                  <th className="px-5 py-3.5 text-right text-[11px] font-bold uppercase tracking-wider hidden md:table-cell" style={{ color: TX2 }}>Stock</th>
                  <th className="px-5 py-3.5 text-center text-[11px] font-bold uppercase tracking-wider" style={{ color: TX2 }}>Status</th>
                  <th className="px-5 py-3.5 text-center text-[11px] font-bold uppercase tracking-wider" style={{ color: TX2 }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-14 text-center empty-state-premium">
                      <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background: "var(--primary-light)" }}>
                        <Package size={28} style={{ color: V, opacity: 0.3 }} />
                      </div>
                      <p className="text-sm font-bold" style={{ color: TX2 }}>No products found</p>
                      <p className="text-[11px] mt-1" style={{ color: TX2 }}>Try adjusting your search or filters</p>
                    </td>
                  </tr>
                ) : filtered.map((product: any, i: number) => {
                  const stock = product.available_stock ?? product.stock ?? 0;
                  const stockStatus = stock <= 0 ? "Out of Stock" : stock < 20 ? "Low Stock" : "In Stock";
                  const stockColor = stock <= 0 ? ERROR : stock < 20 ? WARNING : SUCCESS;
                  const stockBg = stock <= 0 ? "var(--error-bg)" : stock < 20 ? "var(--warning-bg)" : "var(--success-bg)";

                  return (
                    <tr key={product.sku || i} className="table-row-modern"
                      style={{ borderBottom: i < filtered.length - 1 ? `1px solid ${BD}` : undefined }}>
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
                            <div className="text-sm font-bold truncate max-w-[180px]" style={{ color: TX }}>{product.name}</div>
                            <div className="text-[10px] font-mono mt-0.5" style={{ color: TX2 }}>{product.sku}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 hidden sm:table-cell">
                        <span className="text-xs font-medium" style={{ color: TX2 }}>{product.category || "—"}</span>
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
        ) : (
          /* Grid View */
          <div className="p-5">
            {filtered.length === 0 ? (
              <div className="text-center py-14 empty-state-premium">
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background: "var(--primary-light)" }}>
                  <Package size={28} style={{ color: V, opacity: 0.3 }} />
                </div>
                <p className="text-sm font-bold" style={{ color: TX2 }}>No products found</p>
                <p className="text-[11px] mt-1" style={{ color: TX2 }}>Try adjusting your search or filters</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
                {filtered.map((product: any) => {
                  const stock = product.available_stock ?? product.stock ?? 0;
                  const outOfStock = stock <= 0;
                  const lowStock = stock > 0 && stock < 20;
                  return (
                    <div key={product.sku}
                      className="rounded-xl border p-4 product-card-hover group"
                      style={{ borderColor: BD, background: "var(--card)" }}>
                      <div className="w-full h-20 rounded-lg flex items-center justify-center mb-3 overflow-hidden"
                        style={{ background: VL }}>
                        {product.image ? (
                          <img src={product.image} alt={product.name} className="w-full h-20 object-cover rounded-lg" />
                        ) : (
                          <Package size={24} style={{ color: V, opacity: 0.4 }} />
                        )}
                      </div>
                      <div className="text-[12px] font-bold truncate" style={{ color: TX }}>{product.name}</div>
                      {product.category && <div className="text-[10px] font-medium mt-0.5" style={{ color: TX2 }}>{product.category}</div>}
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-sm font-extrabold" style={{ color: V }}>${parseFloat(product.price).toFixed(2)}</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                          style={{
                            background: outOfStock ? "var(--error-bg)" : lowStock ? "var(--warning-bg)" : "var(--success-bg)",
                            color: outOfStock ? ERROR : lowStock ? WARNING : SUCCESS,
                          }}>
                          {outOfStock ? "Out" : lowStock ? `${stock} left` : "In Stock"}
                        </span>
                      </div>
                      <button onClick={() => onAddToPos?.(product)}
                        disabled={outOfStock}
                        className="w-full mt-3 py-2 rounded-lg text-[11px] font-bold text-white transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
                        style={{ background: V }}>
                        Add to POS
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
