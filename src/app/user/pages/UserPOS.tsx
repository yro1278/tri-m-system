import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import {
  Search, ShoppingCart, Plus, Minus, Trash2, CheckCircle, X, Printer,
  CreditCard, Wallet, Tag, Package, ShoppingBag, ArrowRight,
} from "lucide-react";
import { apiFetch } from "../../../lib/api";

const TX = "var(--foreground)";
const TX2 = "var(--muted-foreground)";
const BD = "var(--border)";
const V = "var(--primary)";
const VL = "var(--primary-light)";
const VLR = "var(--primary-lighter)";
const SUCCESS = "var(--success)";
const ERROR = "var(--error)";
const WARNING = "var(--warning)";

interface Props {
  data: { posProducts: any[]; posSales: any[]; refresh: () => void };
  cart: any[];
  setCart: React.Dispatch<React.SetStateAction<any[]>>;
}

export default function UserPOS({ data, cart, setCart }: Props) {
  const { posProducts, posSales, refresh } = data;
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [customerName, setCustomerName] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"Cash" | "GCash" | "Card">("Cash");
  const [discount, setDiscount] = useState(0);
  const [discountType, setDiscountType] = useState<"percentage" | "fixed">("percentage");
  const [amountTendered, setAmountTendered] = useState("");
  const [showReceipt, setShowReceipt] = useState<any>(null);
  const [busy, setBusy] = useState(false);
  const [products, setProducts] = useState<any[]>(posProducts);
  const [activeTab, setActiveTab] = useState<"pos" | "history">("pos");
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "warning" } | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((message: string, type: "success" | "error" | "warning" = "success") => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast({ message, type });
    toastTimer.current = setTimeout(() => setToast(null), 2500);
  }, []);

  useEffect(() => { return () => { if (toastTimer.current) clearTimeout(toastTimer.current); }; }, []);

  useEffect(() => { setProducts(posProducts); }, [posProducts]);

  const categories = useMemo(() =>
    ["All", ...Array.from(new Set(products.map((p: any) => p.category).filter(Boolean)))],
    [products]
  );

  const filtered = useMemo(() => products.filter((p: any) => {
    const matchSearch = !search || p.name?.toLowerCase().includes(search.toLowerCase()) || p.sku?.toLowerCase().includes(search.toLowerCase());
    const matchCat = categoryFilter === "All" || p.category === categoryFilter;
    return matchSearch && matchCat;
  }), [products, search, categoryFilter]);

  const addToCart = (product: any) => {
    if (!product || !product.sku) {
      showToast("Invalid product data.", "error");
      return;
    }
    const stock = product.available_stock ?? product.stock ?? 0;
    if (stock <= 0) {
      showToast("This product is out of stock.", "error");
      return;
    }
    const existing = cart.find(i => i.sku === product.sku);
    if (existing && existing.quantity >= stock) {
      showToast(`Only ${stock} unit${stock !== 1 ? "s" : ""} available.`, "warning");
      return;
    }
    setCart(prev => {
      const alreadyInCart = prev.find(i => i.sku === product.sku);
      if (alreadyInCart) {
        return prev.map(i => i.sku === product.sku
          ? { ...i, quantity: i.quantity + 1, total_price: (i.quantity + 1) * i.unit_price }
          : i);
      }
      return [...prev, {
        sku: product.sku,
        name: product.name || "Unknown Product",
        category: product.category || "",
        unit_price: parseFloat(product.price) || 0,
        quantity: 1,
        total_price: parseFloat(product.price) || 0,
        stock,
        image: product.image || null,
      }];
    });
    showToast("Product added to cart.", "success");
  };

  const updateQty = (sku: string, qty: number) => {
    if (qty <= 0) {
      setCart(prev => prev.filter(i => i.sku !== sku));
      return;
    }
    setCart(prev => prev.map(i => {
      if (i.sku !== sku) return i;
      const maxStock = i.stock ?? Infinity;
      const clampedQty = Math.min(qty, maxStock);
      if (clampedQty < qty) {
        showToast(`Only ${maxStock} unit${maxStock !== 1 ? "s" : ""} available.`, "warning");
      }
      return { ...i, quantity: clampedQty, total_price: clampedQty * i.unit_price };
    }));
  };

  const removeFromCart = (sku: string) => setCart(prev => prev.filter(i => i.sku !== sku));
  const clearCart = () => setCart([]);

  const subtotal = cart.reduce((sum, i) => sum + i.total_price, 0);
  const discountAmt = discountType === "fixed" ? discount : subtotal * (discount / 100);
  const afterDiscount = Math.max(0, subtotal - discountAmt);
  const tax = afterDiscount * 0.12;
  const total = afterDiscount + tax;
  const change = parseFloat(amountTendered || "0") - total;

  const handleCheckout = async () => {
    if (!cart.length) return alert("Cart is empty");
    if (paymentMethod === "Cash" && (!amountTendered || parseFloat(amountTendered) < total)) {
      return alert("Amount tendered must cover the total");
    }
    setBusy(true);
    try {
      const result = await apiFetch<any>("/pos/checkout", {
        method: "POST",
        body: JSON.stringify({
          customer_name: customerName || "Walk-in Customer",
          items: cart.map(i => ({ sku: i.sku, name: i.name, quantity: i.quantity, unit_price: i.unit_price, total_price: i.total_price })),
          payment_method: paymentMethod,
          amount_tendered: paymentMethod === "Cash" ? parseFloat(amountTendered) : total,
          discount, discount_type: discountType,
        }),
      });
      setShowReceipt({
        ...result, cart, subtotal, discount: discountAmt, tax, total,
        payment_method: paymentMethod,
        amount_tendered: paymentMethod === "Cash" ? parseFloat(amountTendered) : total,
        change: paymentMethod === "Cash" ? change : 0,
        customer_name: customerName || "Walk-in Customer",
      });
      setCart([]); setCustomerName(""); setAmountTendered(""); setDiscount(0);
      refresh();
    } catch (err: any) { alert(err.message); }
    setBusy(false);
  };

  const filteredSales = posSales.slice(-20).reverse().filter((s: any) =>
    !search || s.receipt_number?.toLowerCase().includes(search.toLowerCase()) || s.customer_name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5 min-w-0">
      {/* Header with tabs */}
      <div className="flex items-center justify-between animate-fade-in-up">
        <div>
          <h1 className="text-lg font-bold tracking-tight" style={{ color: TX }}>Point of Sale</h1>
          <p className="text-[11px] mt-0.5" style={{ color: TX2 }}>Process sales and manage transactions</p>
        </div>
        <div className="flex gap-1 p-1 rounded-xl" style={{ background: "var(--surface)" }}>
          <button onClick={() => setActiveTab("pos")}
            className={cx("px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200", activeTab === "pos" ? "shadow-sm" : "")}
            style={{
              color: activeTab === "pos" ? "#fff" : TX2,
              background: activeTab === "pos" ? V : "transparent",
            }}>
            <span className="flex items-center gap-1.5"><CreditCard size={13} /> POS Terminal</span>
          </button>
          <button onClick={() => setActiveTab("history")}
            className={cx("px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200", activeTab === "history" ? "shadow-sm" : "")}
            style={{
              color: activeTab === "history" ? "#fff" : TX2,
              background: activeTab === "history" ? V : "transparent",
            }}>
            <span className="flex items-center gap-1.5"><Package size={13} /> History</span>
          </button>
        </div>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div className={`fixed top-5 right-5 z-[200] max-w-xs px-4 py-3 rounded-xl shadow-lg border flex items-center gap-2.5 animate-slide-in-right transition-all duration-300`}
          style={{
            background: toast.type === "success" ? "var(--success-bg)" : toast.type === "error" ? "var(--error-bg)" : "var(--warning-bg)",
            borderColor: toast.type === "success" ? "var(--success-border)" : toast.type === "error" ? "var(--error-border)" : "var(--warning-border)",
            color: toast.type === "success" ? SUCCESS : toast.type === "error" ? ERROR : WARNING,
          }}>
          <CheckCircle size={15} style={{ flexShrink: 0 }} />
          <span className="text-xs font-bold">{toast.message}</span>
        </div>
      )}

      {/* Receipt modal */}
      {showReceipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 modal-overlay animate-fade-in"
          style={{ background: "rgba(0,0,0,0.5)", backdropFilter: "blur(6px)" }}
          onClick={() => setShowReceipt(null)}>
          <div className="rounded-2xl shadow-2xl w-full max-w-md p-7 modal-content animate-scale-in"
            style={{ background: "var(--card)", border: `1px solid ${BD}` }}
            onClick={e => e.stopPropagation()}>
            <div className="text-center space-y-4">
              <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto"
                style={{ background: "var(--success-bg)" }}>
                <CheckCircle size={32} style={{ color: SUCCESS }} />
              </div>
              <div>
                <div className="text-lg font-extrabold tracking-tight" style={{ color: TX }}>Payment Successful</div>
                <div className="text-xs mt-1 font-mono" style={{ color: TX2 }}>Receipt #{showReceipt.data?.receipt_number}</div>
              </div>
              <div className="rounded-xl p-4 space-y-2" style={{ background: "var(--surface)" }}>
                {showReceipt.cart?.map((i: any) => (
                  <div key={i.sku} className="flex justify-between text-sm">
                    <span style={{ color: TX2 }}>{i.name} x{i.quantity}</span>
                    <span className="font-bold" style={{ color: TX }}>${i.total_price.toFixed(2)}</span>
                  </div>
                ))}
                <div className="flex justify-between pt-2 border-t" style={{ borderColor: BD }}>
                  <span className="font-bold" style={{ color: TX }}>Total</span>
                  <span className="font-extrabold" style={{ color: V }}>${showReceipt.total?.toFixed(2)}</span>
                </div>
                {showReceipt.payment_method === "Cash" && (
                  <>
                    <div className="flex justify-between text-sm"><span style={{ color: TX2 }}>Cash</span><span className="font-semibold" style={{ color: TX }}>${showReceipt.amount_tendered?.toFixed(2)}</span></div>
                    <div className="flex justify-between text-sm"><span style={{ color: TX2 }}>Change</span><span className="font-bold" style={{ color: SUCCESS }}>${showReceipt.change?.toFixed(2)}</span></div>
                  </>
                )}
              </div>
              <div className="flex gap-2.5 pt-1">
                <button onClick={() => window.print()}
                  className="flex-1 py-3 rounded-xl text-sm font-bold text-white flex items-center justify-center gap-2 btn-ripple btn-primary-modern">
                  <Printer size={14} /> Print Receipt
                </button>
                <button onClick={() => setShowReceipt(null)}
                  className="flex-1 py-3 rounded-xl text-sm font-semibold border transition-colors hover:bg-gray-50"
                  style={{ borderColor: BD, color: TX }}>Close</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === "pos" ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 min-w-0">
          {/* ─── LEFT: Products Section ──────────────────────────── */}
          <div className="lg:col-span-2 space-y-4 min-w-0">
            {/* Search Bar */}
            <div className="relative">
              <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: TX2 }} />
              <input placeholder="Search products by name or SKU..."
                value={search} onChange={e => setSearch(e.target.value)}
                className="w-full pl-11 pr-4 py-3.5 rounded-xl border text-sm focus:outline-none input-modern font-medium"
                style={{ borderColor: BD, color: TX, background: "var(--card)" }} />
            </div>

            {/* Category Filter Chips */}
            <div className="flex gap-2 overflow-x-auto pb-1 custom-scrollbar">
              {categories.map(cat => (
                <button key={cat} onClick={() => setCategoryFilter(cat)}
                  className="shrink-0 px-4 py-2 rounded-xl text-[11px] font-bold transition-all duration-200"
                  style={{
                    background: categoryFilter === cat ? V : "var(--card)",
                    color: categoryFilter === cat ? "#fff" : TX2,
                    border: `1px solid ${categoryFilter === cat ? V : BD}`,
                  }}>
                  {cat}
                </button>
              ))}
            </div>

            {/* Product Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 max-h-[calc(100vh-260px)] overflow-y-auto overflow-x-hidden custom-scrollbar">
              {filtered.map((product: any) => {
                const stock = product.available_stock ?? product.stock ?? 0;
                const outOfStock = stock <= 0;
                const lowStock = stock > 0 && stock < 20;
                return (
                  <button key={product.sku}
                    onClick={() => !outOfStock && addToCart(product)}
                    disabled={outOfStock}
                    className="text-left rounded-xl border p-3.5 product-card-hover disabled:opacity-40 disabled:cursor-not-allowed disabled:transform-none group transition-all duration-200"
                    style={{ borderColor: BD, background: "var(--card)" }}>
                    {/* Product Image / Placeholder */}
                    <div className="w-full h-18 rounded-lg flex items-center justify-center mb-3 overflow-hidden"
                      style={{ background: VLR, height: "72px" }}>
                      {product.image ? (
                        <img src={product.image} alt={product.name} className="w-full h-full object-cover rounded-lg" />
                      ) : (
                        <Package size={22} style={{ color: V, opacity: 0.4 }} />
                      )}
                    </div>
                    {/* Product Info */}
                    <div className="text-[12px] font-bold truncate leading-tight" style={{ color: TX }}>{product.name}</div>
                    {product.category && (
                      <div className="text-[10px] font-semibold mt-1" style={{ color: TX2 }}>{product.category}</div>
                    )}
                    <div className="flex items-center justify-between mt-2.5">
                      <span className="text-sm font-extrabold" style={{ color: V }}>${parseFloat(product.price).toFixed(2)}</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                        style={{
                          background: outOfStock ? "var(--error-bg)" : lowStock ? "var(--warning-bg)" : "var(--success-bg)",
                          color: outOfStock ? ERROR : lowStock ? WARNING : SUCCESS,
                        }}>
                        {outOfStock ? "Out" : lowStock ? `${stock} left` : "In Stock"}
                      </span>
                    </div>
                    {!outOfStock && (
                      <div className="mt-2.5 w-full py-2 rounded-lg text-[11px] font-bold text-center transition-all duration-200 opacity-0 group-hover:opacity-100"
                        style={{ background: V, color: "#fff" }}>
                        + Add to Cart
                      </div>
                    )}
                  </button>
                );
              })}
              {filtered.length === 0 && (
                <div className="col-span-full text-center py-16 empty-state-premium">
                  <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background: VLR }}>
                    <ShoppingBag size={28} style={{ color: V, opacity: 0.3 }} />
                  </div>
                  <p className="text-sm font-bold" style={{ color: TX2 }}>No products found</p>
                  <p className="text-[11px] mt-1" style={{ color: TX2 }}>Try adjusting your search or category</p>
                </div>
              )}
            </div>
          </div>

          {/* ─── RIGHT: Cart Section ─────────────────────────────── */}
          <div className="rounded-2xl border flex flex-col overflow-hidden min-w-0"
            style={{ borderColor: BD, background: "var(--card)", maxHeight: "calc(100vh - 160px)" }}>
            {/* Cart Header */}
            <div className="p-5 border-b flex items-center justify-between" style={{ borderColor: BD }}>
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: VL }}>
                  <ShoppingCart size={16} style={{ color: V }} />
                </div>
                <div>
                  <span className="text-sm font-bold block" style={{ color: TX }}>Cart</span>
                  <span className="text-[10px] font-medium" style={{ color: TX2 }}>{cart.length} item{cart.length !== 1 ? "s" : ""}</span>
                </div>
              </div>
              {cart.length > 0 && (
                <button onClick={clearCart}
                  className="text-[10px] font-bold px-2.5 py-1.5 rounded-lg transition-colors hover:bg-red-50"
                  style={{ color: ERROR }}>
                  Clear All
                </button>
              )}
            </div>

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 space-y-2.5 custom-scrollbar">
              {cart.length === 0 ? (
                <div className="text-center py-10">
                  <div className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-3" style={{ background: "var(--surface)" }}>
                    <ShoppingCart size={20} style={{ color: BD }} />
                  </div>
                  <p className="text-xs font-bold" style={{ color: TX2 }}>Cart is empty</p>
                  <p className="text-[10px] mt-0.5" style={{ color: TX2 }}>Add products to get started</p>
                </div>
              ) : cart.map((item) => (
                <div key={item.sku} className="flex items-center gap-3 p-3 rounded-xl cart-item-enter"
                  style={{ background: "var(--surface)" }}>
                  {/* Product Image */}
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 overflow-hidden"
                    style={{ background: VL }}>
                    {item.image ? (
                      <img src={item.image} alt={item.name} className="w-10 h-10 object-cover rounded-lg" />
                    ) : (
                      <Package size={14} style={{ color: V, opacity: 0.5 }} />
                    )}
                  </div>
                  {/* Product Info */}
                  <div className="flex-1 min-w-0">
                    <div className="text-[11px] font-bold truncate" style={{ color: TX }}>{item.name}</div>
                    <div className="text-[10px] font-medium" style={{ color: TX2 }}>${item.unit_price.toFixed(2)} each</div>
                  </div>
                  {/* Quantity Controls */}
                  <div className="flex items-center gap-1.5">
                    <button onClick={() => updateQty(item.sku, item.quantity - 1)}
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-xs transition-colors hover:bg-gray-200"
                      style={{ color: TX2, background: "var(--card)" }}>
                      <Minus size={12} />
                    </button>
                    <span className="text-xs font-extrabold w-6 text-center" style={{ color: TX }}>{item.quantity}</span>
                    <button onClick={() => updateQty(item.sku, item.quantity + 1)}
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-xs transition-colors hover:bg-gray-200"
                      style={{ color: TX2, background: "var(--card)" }}>
                      <Plus size={12} />
                    </button>
                  </div>
                  {/* Price + Remove */}
                  <div className="text-right shrink-0">
                    <div className="text-xs font-extrabold" style={{ color: V }}>${item.total_price.toFixed(2)}</div>
                    <button onClick={() => removeFromCart(item.sku)}
                      className="mt-0.5 p-1 rounded-md transition-colors hover:bg-red-50" style={{ color: ERROR }}>
                      <Trash2 size={11} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Cart Footer - Checkout Area */}
            <div className="p-5 border-t space-y-3.5" style={{ borderColor: BD }}>
              {/* Customer Name */}
              <div>
                <label className="block text-[10px] font-bold mb-1.5 uppercase tracking-wider" style={{ color: TX2 }}>Customer Name</label>
                <input value={customerName} onChange={e => setCustomerName(e.target.value)} placeholder="Walk-in Customer"
                  className="w-full min-w-0 px-3.5 py-2.5 rounded-xl border text-xs font-medium input-modern"
                  style={{ borderColor: BD, color: TX, background: "var(--input-background)" }} />
              </div>

              {/* Payment + Discount Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[10px] font-bold mb-1.5 uppercase tracking-wider" style={{ color: TX2 }}>Payment</label>
                  <select value={paymentMethod} onChange={e => setPaymentMethod(e.target.value as any)}
                    className="w-full min-w-0 px-3 py-2.5 rounded-xl border text-xs font-semibold"
                    style={{ borderColor: BD, color: TX, background: "var(--input-background)" }}>
                    <option>Cash</option><option>GCash</option><option>Card</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold mb-1.5 uppercase tracking-wider" style={{ color: TX2 }}>Discount</label>
                  <div className="flex gap-1.5 min-w-0">
                    <input type="number" value={discount} onChange={e => setDiscount(+e.target.value)} min={0}
                      className="flex-1 min-w-0 px-2.5 py-2.5 rounded-xl border text-xs font-medium"
                      style={{ borderColor: BD, color: TX, background: "var(--input-background)" }} />
                    <select value={discountType} onChange={e => setDiscountType(e.target.value as any)}
                      className="shrink-0 px-2.5 py-2.5 rounded-xl border text-[10px] font-bold"
                      style={{ borderColor: BD, color: TX, background: "var(--input-background)" }}>
                      <option value="percentage">%</option><option value="fixed">$</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Cash Input */}
              {paymentMethod === "Cash" && (
                <div>
                  <label className="block text-[10px] font-bold mb-1.5 uppercase tracking-wider" style={{ color: TX2 }}>Cash Tendered</label>
                  <input type="number" step="0.01" value={amountTendered} onChange={e => setAmountTendered(e.target.value)}
                    className="w-full min-w-0 px-3.5 py-2.5 rounded-xl border text-sm font-bold input-modern"
                    style={{ borderColor: BD, color: TX, background: "var(--input-background)" }}
                    placeholder="0.00" />
                </div>
              )}

              {/* Totals */}
              <div className="rounded-xl p-3.5 space-y-2 min-w-0" style={{ background: "var(--surface)" }}>
                <div className="flex justify-between text-xs min-w-0">
                  <span className="font-medium shrink-0" style={{ color: TX2 }}>Subtotal</span>
                  <span className="font-bold min-w-0 truncate" style={{ color: TX }}>${subtotal.toFixed(2)}</span>
                </div>
                {discountAmt > 0 && (
                  <div className="flex justify-between text-xs min-w-0">
                    <span className="font-medium shrink-0" style={{ color: TX2 }}>Discount</span>
                    <span className="font-bold min-w-0 truncate" style={{ color: SUCCESS }}>-${discountAmt.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-xs min-w-0">
                  <span className="font-medium shrink-0" style={{ color: TX2 }}>Tax (12%)</span>
                  <span className="font-bold min-w-0 truncate" style={{ color: TX }}>${tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between pt-2 border-t min-w-0" style={{ borderColor: BD }}>
                  <span className="text-sm font-extrabold shrink-0" style={{ color: TX }}>Total</span>
                  <span className="text-lg font-extrabold tracking-tight min-w-0 truncate" style={{ color: V }}>${total.toFixed(2)}</span>
                </div>
                {paymentMethod === "Cash" && change > 0 && (
                  <div className="flex justify-between text-xs min-w-0">
                    <span className="font-bold shrink-0" style={{ color: TX }}>Change</span>
                    <span className="font-extrabold min-w-0 truncate" style={{ color: SUCCESS }}>${change.toFixed(2)}</span>
                  </div>
                )}
              </div>

              {/* Checkout Button */}
              <button onClick={handleCheckout} disabled={busy || cart.length === 0}
                className="w-full py-3.5 rounded-xl text-sm font-extrabold text-white flex items-center justify-center gap-2 disabled:opacity-50 btn-primary-modern btn-ripple transition-all duration-200"
                style={{ background: V }}>
                {busy ? (
                  <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Processing...</>
                ) : (
                  <>Complete Sale <ArrowRight size={15} /></>
                )}
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* ─── Sales History ─────────────────────────────────────── */
        <div className="rounded-2xl border overflow-hidden card-hover animate-fade-in-up" style={{ borderColor: BD, background: "var(--card)" }}>
          <div className="p-5 pb-3">
            <div className="relative">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: TX2 }} />
              <input placeholder="Search receipts or customer names..."
                value={search} onChange={e => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl border text-sm focus:outline-none input-modern font-medium"
                style={{ borderColor: BD, color: TX, background: "var(--input-background)" }} />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="table-header-premium" style={{ borderBottom: `1px solid ${BD}` }}>
                  <th className="px-6 py-3.5 text-left text-[10px] md:text-[11px] font-bold uppercase tracking-wider" style={{ color: TX2 }}>Receipt #</th>
                  <th className="px-6 py-3.5 text-left text-[10px] md:text-[11px] font-bold uppercase tracking-wider hidden sm:table-cell" style={{ color: TX2 }}>Customer</th>
                  <th className="px-6 py-3.5 text-left text-[10px] md:text-[11px] font-bold uppercase tracking-wider hidden md:table-cell" style={{ color: TX2 }}>Payment</th>
                  <th className="px-6 py-3.5 text-right text-[10px] md:text-[11px] font-bold uppercase tracking-wider" style={{ color: TX2 }}>Total</th>
                  <th className="px-6 py-3.5 text-left text-[10px] md:text-[11px] font-bold uppercase tracking-wider" style={{ color: TX2 }}>Date</th>
                </tr>
              </thead>
              <tbody>
                {filteredSales.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center empty-state-premium">
                      <div className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-3" style={{ background: VLR }}>
                        <Package size={20} style={{ color: V, opacity: 0.3 }} />
                      </div>
                      <p className="text-sm font-bold" style={{ color: TX2 }}>No transactions found</p>
                    </td>
                  </tr>
                ) : filteredSales.map((sale: any, i: number) => (
                  <tr key={sale.id || i} className="table-row-modern transition-all duration-150"
                    style={{ borderBottom: i < filteredSales.length - 1 ? `1px solid ${BD}` : undefined }}>
                    <td className="px-6 py-3.5 text-xs font-mono font-bold" style={{ color: TX }}>{sale.receipt_number}</td>
                    <td className="px-6 py-3.5 text-[13px] font-semibold hidden sm:table-cell" style={{ color: TX }}>{sale.customer_name || "Walk-in"}</td>
                    <td className="px-6 py-3.5 hidden md:table-cell">
                      <span className="text-[10px] font-bold px-2.5 py-1 rounded-full"
                        style={{ background: "var(--surface)", color: TX2 }}>{sale.payment_method}</span>
                    </td>
                    <td className="px-6 py-3.5 text-sm font-extrabold text-right" style={{ color: V }}>${parseFloat(sale.total).toFixed(2)}</td>
                    <td className="px-6 py-3.5 text-[11px] font-medium" style={{ color: TX2 }}>{sale.created_at ? new Date(sale.created_at).toLocaleString() : ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function cx(...c: (string | false | undefined | null)[]) { return c.filter(Boolean).join(" "); }
