import { useState, useMemo } from "react";
import { Search, ListOrdered, Calendar, Eye, X, CheckCircle, Package, ShoppingCart } from "lucide-react";

const TX = "var(--foreground)";
const TX2 = "var(--muted-foreground)";
const BD = "var(--border)";
const V = "var(--primary)";
const VL = "var(--primary-light)";
const SUCCESS = "var(--success)";
const WARNING = "var(--warning)";
const INFO = "var(--info)";
const ERROR = "var(--error)";

interface Props {
  data: { posSales: any[] };
  user: any;
}

export default function UserOrders({ data, user }: Props) {
  const { posSales } = data;
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [viewOrder, setViewOrder] = useState<any>(null);

  const orders = useMemo(() => posSales.map((sale: any) => ({
    id: sale.receipt_number || `ORD-${sale.id}`,
    customer: sale.customer_name || "Walk-in",
    total: parseFloat(sale.total) || 0,
    items: sale.items || [],
    payment_method: sale.payment_method || "Cash",
    status: sale.status === "Voided" ? "Cancelled" : "Completed",
    created_at: sale.created_at,
  })).reverse(), [posSales]);

  const filtered = useMemo(() => orders.filter((o: any) => {
    const matchSearch = !search ||
      o.id?.toLowerCase().includes(search.toLowerCase()) ||
      o.customer?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "All" || o.status === statusFilter;
    return matchSearch && matchStatus;
  }), [orders, search, statusFilter]);

  const stats = useMemo(() => ({
    total: orders.length,
    completed: orders.filter(o => o.status === "Completed").length,
    cancelled: orders.filter(o => o.status === "Cancelled").length,
    todayRevenue: orders.filter(o => {
      const today = new Date().toISOString().slice(0, 10);
      return o.created_at?.startsWith(today);
    }).reduce((sum, o) => sum + o.total, 0),
  }), [orders]);

  return (
    <div className="space-y-6 animate-fade-in-up">

      {/* Header */}
      <div>
        <h1 className="text-lg font-bold" style={{ color: TX }}>Orders</h1>
        <p className="text-[11px] mt-0.5" style={{ color: TX2 }}>View and track your processed orders</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 stagger-children">
        {[
          { label: "Total Orders", value: stats.total, icon: ListOrdered, iconBg: VL, iconColor: V, color: V, kpiColor: V },
          { label: "Completed", value: stats.completed, icon: CheckCircle, iconBg: "var(--success-bg)", iconColor: SUCCESS, color: SUCCESS, kpiColor: SUCCESS },
          { label: "Cancelled", value: stats.cancelled, icon: X, iconBg: "var(--error-bg)", iconColor: ERROR, color: ERROR, kpiColor: ERROR },
          { label: "Today's Revenue", value: `$${stats.todayRevenue.toFixed(2)}`, icon: Package, iconBg: "var(--info-bg)", iconColor: INFO, color: V, kpiColor: INFO },
        ].map(s => (
          <div key={s.label} className="stat-card-glow kpi-accent rounded-2xl border p-5 card-hover"
            style={{ borderColor: BD, background: "var(--card)", "--kpi-color": s.kpiColor } as any}>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: s.iconBg }}>
                <s.icon size={16} style={{ color: s.iconColor }} />
              </div>
              <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: TX2 }}>{s.label}</span>
            </div>
            <div className="text-2xl md:text-3xl font-extrabold" style={{ color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: TX2 }} />
          <input placeholder="Search order number or customer..."
            value={search} onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-xl border text-sm font-medium focus:outline-none input-modern"
            style={{ borderColor: BD, color: TX, background: "var(--card)" }} />
        </div>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
          className="px-4 py-3 rounded-xl border text-sm font-semibold focus:outline-none"
          style={{ borderColor: BD, color: TX, background: "var(--card)" }}>
          <option>All</option>
          <option>Completed</option>
          <option>Cancelled</option>
        </select>
      </div>

      {/* Orders Table */}
      <div className="rounded-2xl border overflow-hidden card-hover" style={{ borderColor: BD, background: "var(--card)" }}>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="table-header-premium" style={{ borderBottom: `1px solid ${BD}` }}>
                <th className="px-5 py-3.5 text-left text-[11px] font-bold uppercase tracking-wider" style={{ color: TX2 }}>Order No.</th>
                <th className="px-5 py-3.5 text-left text-[11px] font-bold uppercase tracking-wider hidden sm:table-cell" style={{ color: TX2 }}>Customer</th>
                <th className="px-5 py-3.5 text-left text-[11px] font-bold uppercase tracking-wider hidden md:table-cell" style={{ color: TX2 }}>Payment</th>
                <th className="px-5 py-3.5 text-right text-[11px] font-bold uppercase tracking-wider" style={{ color: TX2 }}>Total</th>
                <th className="px-5 py-3.5 text-center text-[11px] font-bold uppercase tracking-wider" style={{ color: TX2 }}>Status</th>
                <th className="px-5 py-3.5 text-left text-[11px] font-bold uppercase tracking-wider hidden md:table-cell" style={{ color: TX2 }}>Date</th>
                <th className="px-5 py-3.5 text-center text-[11px] font-bold uppercase tracking-wider" style={{ color: TX2 }}>View</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-14 text-center empty-state-premium">
                    <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background: "var(--primary-light)" }}>
                      <ShoppingCart size={28} style={{ color: V, opacity: 0.3 }} />
                    </div>
                    <p className="text-sm font-bold" style={{ color: TX2 }}>No orders found</p>
                    <p className="text-[11px] mt-1" style={{ color: TX2 }}>Try adjusting your search or filters</p>
                  </td>
                </tr>
              ) : filtered.map((order: any, i: number) => (
                <tr key={order.id || i} className="table-row-modern"
                  style={{ borderBottom: i < filtered.length - 1 ? `1px solid ${BD}` : undefined }}>
                  <td className="px-5 py-3.5 text-xs font-mono font-bold" style={{ color: TX }}>{order.id}</td>
                  <td className="px-5 py-3.5 text-sm font-medium hidden sm:table-cell" style={{ color: TX }}>{order.customer}</td>
                  <td className="px-5 py-3.5 hidden md:table-cell">
                    <span className="text-[10px] font-bold px-2.5 py-1 rounded-full"
                      style={{ background: "var(--surface)", color: TX2 }}>{order.payment_method}</span>
                  </td>
                  <td className="px-5 py-3.5 text-sm font-extrabold text-right" style={{ color: V }}>${order.total.toFixed(2)}</td>
                  <td className="px-5 py-3.5 text-center">
                    <span className="text-[10px] font-bold px-2.5 py-1 rounded-full inline-flex items-center gap-1"
                      style={{
                        background: order.status === "Completed" ? "var(--success-bg)" : "var(--error-bg)",
                        color: order.status === "Completed" ? SUCCESS : ERROR,
                      }}>
                      {order.status === "Completed" ? <CheckCircle size={9} /> : <X size={9} />}
                      {order.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-[11px] font-medium hidden md:table-cell" style={{ color: TX2 }}>
                    {order.created_at ? new Date(order.created_at).toLocaleString() : "—"}
                  </td>
                  <td className="px-5 py-3.5 text-center">
                    <button onClick={() => setViewOrder(order)}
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

      {/* Order Detail Modal */}
      {viewOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 modal-overlay"
          style={{ background: "rgba(0,0,0,0.5)", backdropFilter: "blur(6px)" }}
          onClick={() => setViewOrder(null)}>
          <div className="rounded-2xl shadow-2xl w-full max-w-md p-7 modal-content"
            style={{ background: "var(--card)", border: `1px solid ${BD}` }}
            onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <div>
                <div className="text-base font-extrabold" style={{ color: TX }}>Order Details</div>
                <div className="text-[11px] mt-0.5 font-mono" style={{ color: TX2 }}>#{viewOrder.id}</div>
              </div>
              <button onClick={() => setViewOrder(null)} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-gray-100 transition-colors" style={{ color: TX2 }}>
                <X size={16} />
              </button>
            </div>
            <div className="rounded-xl p-4 space-y-3" style={{ background: "var(--surface)" }}>
              <div className="flex justify-between text-sm"><span style={{ color: TX2 }}>Customer</span><span className="font-bold" style={{ color: TX }}>{viewOrder.customer}</span></div>
              <div className="flex justify-between text-sm"><span style={{ color: TX2 }}>Payment</span><span className="font-bold" style={{ color: TX }}>{viewOrder.payment_method}</span></div>
              <div className="flex justify-between text-sm"><span style={{ color: TX2 }}>Status</span>
                <span className="text-[10px] font-bold px-2.5 py-1 rounded-full"
                  style={{
                    background: viewOrder.status === "Completed" ? "var(--success-bg)" : "var(--error-bg)",
                    color: viewOrder.status === "Completed" ? SUCCESS : ERROR,
                  }}>
                  {viewOrder.status}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t font-bold" style={{ borderColor: BD }}>
                <span style={{ color: TX }}>Total</span>
                <span className="text-lg font-extrabold" style={{ color: V }}>${viewOrder.total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm"><span style={{ color: TX2 }}>Date</span><span className="font-medium" style={{ color: TX }}>{viewOrder.created_at ? new Date(viewOrder.created_at).toLocaleString() : "—"}</span></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
