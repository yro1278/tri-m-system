import { useState, useMemo } from "react";
import { Search, Receipt, TrendingUp, DollarSign, Calendar, Eye, X, FileText } from "lucide-react";

const TX = "var(--foreground)";
const TX2 = "var(--muted-foreground)";
const BD = "var(--border)";
const V = "var(--primary)";
const VL = "var(--primary-light)";
const SUCCESS = "var(--success)";
const INFO = "var(--info)";
const ERROR = "var(--error)";

interface Props {
  data: { posSales: any[] };
  user: any;
}

export default function UserTransactions({ data, user }: Props) {
  const { posSales } = data;
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [viewSale, setViewSale] = useState<any>(null);

  const filtered = useMemo(() => posSales.filter((s: any) => {
    const matchSearch = !search ||
      s.receipt_number?.toLowerCase().includes(search.toLowerCase()) ||
      s.customer_name?.toLowerCase().includes(search.toLowerCase());
    const matchDate = !dateFilter || s.created_at?.startsWith(dateFilter);
    const matchStatus = statusFilter === "All" ||
      (statusFilter === "Completed" && s.status !== "Voided") ||
      (statusFilter === "Voided" && s.status === "Voided");
    return matchSearch && matchDate && matchStatus;
  }).reverse(), [posSales, search, dateFilter, statusFilter]);

  const totalRevenue = filtered.reduce((sum: number, s: any) => sum + (parseFloat(s.total) || 0), 0);
  const avgSale = filtered.length > 0 ? totalRevenue / filtered.length : 0;

  return (
    <div className="space-y-6 animate-fade-in-up">

      {/* Header */}
      <div>
        <h1 className="text-lg font-bold" style={{ color: TX }}>My Transactions</h1>
        <p className="text-[11px] mt-0.5" style={{ color: TX2 }}>View your sales transaction history</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 stagger-children">
        <div className="stat-card-glow kpi-accent rounded-2xl border p-5 card-hover" style={{ borderColor: BD, background: "var(--card)", "--kpi-color": V } as any}>
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: VL }}>
              <Receipt size={16} style={{ color: V }} />
            </div>
            <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: TX2 }}>Transactions</span>
          </div>
          <div className="text-2xl md:text-3xl font-extrabold" style={{ color: TX }}>{filtered.length}</div>
        </div>
        <div className="stat-card-glow kpi-accent rounded-2xl border p-5 card-hover" style={{ borderColor: BD, background: "var(--card)", "--kpi-color": SUCCESS } as any}>
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "var(--success-bg)" }}>
              <DollarSign size={16} style={{ color: SUCCESS }} />
            </div>
            <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: TX2 }}>Total Revenue</span>
          </div>
          <div className="text-2xl md:text-3xl font-extrabold" style={{ color: SUCCESS }}>${totalRevenue.toFixed(2)}</div>
        </div>
        <div className="stat-card-glow kpi-accent rounded-2xl border p-5 col-span-2 md:col-span-1 card-hover" style={{ borderColor: BD, background: "var(--card)", "--kpi-color": INFO } as any}>
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "var(--info-bg)" }}>
              <TrendingUp size={16} style={{ color: INFO }} />
            </div>
            <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: TX2 }}>Average Sale</span>
          </div>
          <div className="text-2xl md:text-3xl font-extrabold" style={{ color: TX }}>${avgSale.toFixed(2)}</div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: TX2 }} />
          <input placeholder="Search receipt or customer..."
            value={search} onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-xl border text-sm font-medium focus:outline-none input-modern"
            style={{ borderColor: BD, color: TX, background: "var(--card)" }} />
        </div>
        <div className="relative">
          <Calendar size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: TX2 }} />
          <input type="date" value={dateFilter} onChange={e => setDateFilter(e.target.value)}
            className="pl-10 pr-4 py-3 rounded-xl border text-sm font-medium focus:outline-none"
            style={{ borderColor: BD, color: TX, background: "var(--card)" }} />
        </div>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
          className="px-4 py-3 rounded-xl border text-sm font-semibold focus:outline-none"
          style={{ borderColor: BD, color: TX, background: "var(--card)" }}>
          <option>All</option>
          <option>Completed</option>
          <option>Voided</option>
        </select>
      </div>

      {/* Table */}
      <div className="rounded-2xl border overflow-hidden card-hover" style={{ borderColor: BD, background: "var(--card)" }}>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="table-header-premium" style={{ borderBottom: `1px solid ${BD}` }}>
                <th className="px-5 py-3.5 text-left text-[11px] font-bold uppercase tracking-wider" style={{ color: TX2 }}>Transaction No.</th>
                <th className="px-5 py-3.5 text-left text-[11px] font-bold uppercase tracking-wider hidden sm:table-cell" style={{ color: TX2 }}>Customer</th>
                <th className="px-5 py-3.5 text-left text-[11px] font-bold uppercase tracking-wider hidden md:table-cell" style={{ color: TX2 }}>Payment</th>
                <th className="px-5 py-3.5 text-right text-[11px] font-bold uppercase tracking-wider" style={{ color: TX2 }}>Subtotal</th>
                <th className="px-5 py-3.5 text-right text-[11px] font-bold uppercase tracking-wider hidden sm:table-cell" style={{ color: TX2 }}>Tax</th>
                <th className="px-5 py-3.5 text-right text-[11px] font-bold uppercase tracking-wider" style={{ color: TX2 }}>Total</th>
                <th className="px-5 py-3.5 text-left text-[11px] font-bold uppercase tracking-wider hidden md:table-cell" style={{ color: TX2 }}>Date</th>
                <th className="px-5 py-3.5 text-center text-[11px] font-bold uppercase tracking-wider" style={{ color: TX2 }}>View</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-14 text-center empty-state-premium">
                    <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background: "var(--primary-light)" }}>
                      <FileText size={28} style={{ color: V, opacity: 0.3 }} />
                    </div>
                    <p className="text-sm font-bold" style={{ color: TX2 }}>No transactions found</p>
                    <p className="text-[11px] mt-1" style={{ color: TX2 }}>Try adjusting your search or filters</p>
                  </td>
                </tr>
              ) : filtered.map((sale: any, i: number) => (
                <tr key={sale.id || i} className="table-row-modern"
                  style={{ borderBottom: i < filtered.length - 1 ? `1px solid ${BD}` : undefined }}>
                  <td className="px-5 py-3.5 text-xs font-mono font-bold" style={{ color: TX }}>{sale.receipt_number}</td>
                  <td className="px-5 py-3.5 text-sm font-medium hidden sm:table-cell" style={{ color: TX }}>{sale.customer_name || "Walk-in"}</td>
                  <td className="px-5 py-3.5 hidden md:table-cell">
                    <span className="text-[10px] font-bold px-2.5 py-1 rounded-full"
                      style={{ background: "var(--surface)", color: TX2 }}>{sale.payment_method}</span>
                  </td>
                  <td className="px-5 py-3.5 text-sm text-right font-semibold" style={{ color: TX }}>${parseFloat(sale.subtotal || sale.total).toFixed(2)}</td>
                  <td className="px-5 py-3.5 text-sm text-right hidden sm:table-cell" style={{ color: TX2 }}>${parseFloat(sale.tax || "0").toFixed(2)}</td>
                  <td className="px-5 py-3.5 text-sm font-extrabold text-right" style={{ color: V }}>${parseFloat(sale.total).toFixed(2)}</td>
                  <td className="px-5 py-3.5 text-[11px] font-medium hidden md:table-cell" style={{ color: TX2 }}>{sale.created_at ? new Date(sale.created_at).toLocaleString() : ""}</td>
                  <td className="px-5 py-3.5 text-center">
                    <button onClick={() => setViewSale(sale)}
                      className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors hover:bg-gray-100"
                      style={{ color: TX2 }}>
                      <Eye size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Sale Detail Modal */}
      {viewSale && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 modal-overlay"
          style={{ background: "rgba(0,0,0,0.5)", backdropFilter: "blur(6px)" }}
          onClick={() => setViewSale(null)}>
          <div className="rounded-2xl shadow-2xl w-full max-w-md p-7 modal-content"
            style={{ background: "var(--card)", border: `1px solid ${BD}` }}
            onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <div>
                <div className="text-base font-extrabold" style={{ color: TX }}>Transaction Details</div>
                <div className="text-[11px] mt-0.5 font-mono" style={{ color: TX2 }}>#{viewSale.receipt_number}</div>
              </div>
              <button onClick={() => setViewSale(null)} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-gray-100 transition-colors" style={{ color: TX2 }}>
                <X size={16} />
              </button>
            </div>
            <div className="rounded-xl p-4 space-y-3" style={{ background: "var(--surface)" }}>
              <div className="flex justify-between text-sm"><span style={{ color: TX2 }}>Customer</span><span className="font-bold" style={{ color: TX }}>{viewSale.customer_name || "Walk-in"}</span></div>
              <div className="flex justify-between text-sm"><span style={{ color: TX2 }}>Payment</span><span className="font-bold" style={{ color: TX }}>{viewSale.payment_method}</span></div>
              <div className="flex justify-between text-sm"><span style={{ color: TX2 }}>Subtotal</span><span className="font-semibold" style={{ color: TX }}>${parseFloat(viewSale.subtotal || viewSale.total).toFixed(2)}</span></div>
              <div className="flex justify-between text-sm"><span style={{ color: TX2 }}>Tax</span><span className="font-semibold" style={{ color: TX }}>${parseFloat(viewSale.tax || "0").toFixed(2)}</span></div>
              <div className="flex justify-between pt-2 border-t font-bold" style={{ borderColor: BD }}>
                <span style={{ color: TX }}>Total</span>
                <span className="text-lg font-extrabold" style={{ color: V }}>${parseFloat(viewSale.total).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm"><span style={{ color: TX2 }}>Date</span><span className="font-medium" style={{ color: TX }}>{viewSale.created_at ? new Date(viewSale.created_at).toLocaleString() : "—"}</span></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
