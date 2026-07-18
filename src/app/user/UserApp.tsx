import { useState, useEffect, useCallback, useRef } from "react";
import { createPortal } from "react-dom";
import {
  LayoutDashboard, CreditCard, Package, Search, LogOut,
  ChevronLeft, ChevronRight, ChevronDown, User, Receipt,
  Boxes, X, Bell, Shield, ListOrdered, Moon, Sun,
  Menu as MenuIcon, Settings, CheckCircle,
} from "lucide-react";
import { useAuth } from "../../lib/auth";
import { useTheme } from "../../lib/theme";
import { apiFetch, getToken } from "../../lib/api";
import UserDashboard from "./pages/UserDashboard";
import UserPOS from "./pages/UserPOS";
import UserProducts from "./pages/UserProducts";
import UserTransactions from "./pages/UserTransactions";
import UserProfile from "./pages/UserProfile";
import UserOrders from "./pages/UserOrders";

type UserNavKey = "dashboard" | "pos" | "products" | "orders" | "transactions" | "profile";

const TX = "var(--foreground)";
const TX2 = "var(--muted-foreground)";
const BD = "var(--border)";
const BG = "var(--background)";
const V = "var(--primary)";
const V10 = "var(--primary-10)";
const V20 = "var(--primary-20)";
const V40 = "var(--primary-40)";
const ERROR = "var(--error)";
const SUCCESS = "var(--success)";

const navItems: { key: UserNavKey; icon: any; label: string; group?: string }[] = [
  { key: "dashboard", icon: LayoutDashboard, label: "Dashboard", group: "Main" },
  { key: "pos", icon: CreditCard, label: "Sales / POS", group: "Main" },
  { key: "products", icon: Package, label: "Products", group: "Main" },
  { key: "orders", icon: ListOrdered, label: "Orders", group: "Transactions" },
  { key: "transactions", icon: Receipt, label: "My Transactions", group: "Transactions" },
];

function cx(...c: (string | false | undefined | null)[]) { return c.filter(Boolean).join(" "); }

function formatNotifTime(dateStr: string) {
  if (!dateStr) return "";
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

function useUserData(isAuthed: boolean) {
  const [posProducts, setPosProducts] = useState<any[]>([]);
  const [posSales, setPosSales] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const [products, sales] = await Promise.all([
        apiFetch<any[]>('/pos/products').catch(() => []),
        apiFetch<any[]>('/pos/sales').catch(() => []),
      ]);
      setPosProducts(products);
      setPosSales(sales);
    } catch { /* ignore */ }
    setLoading(false);
  }, []);

  useEffect(() => { if (isAuthed && getToken()) refresh(); else setLoading(false); }, [isAuthed, refresh]);

  return { posProducts, posSales, loading, refresh };
}

export default function UserApp() {
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const data = useUserData(!!user);
  const [active, setActive] = useState<UserNavKey>("dashboard");
  const [collapsed, setCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Notification state
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifTriggerRef = useRef<HTMLButtonElement>(null);
  const notifPortalRef = useRef<HTMLDivElement>(null);
  const [notifPos, setNotifPos] = useState<{ top: number; right: number }>({ top: 0, right: 0 });

  // Profile dropdown
  const [profileOpen, setProfileOpen] = useState(false);
  const profileTriggerRef = useRef<HTMLButtonElement>(null);
  const profilePortalRef = useRef<HTMLDivElement>(null);
  const [profilePos, setProfilePos] = useState<{ top: number; right: number }>({ top: 0, right: 0 });
  const [showSignOutConfirm, setShowSignOutConfirm] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  useEffect(() => { if (isMobile) setCollapsed(true); }, [isMobile]);

  useEffect(() => { (window as any).__userSetActive = setActive; return () => { delete (window as any).__userSetActive; }; }, []);

  // ─── Shared POS Cart State ─────────────────────────────────────────────
  const [cart, setCart] = useState<any[]>([]);
  const [cartToast, setCartToast] = useState<string | null>(null);
  const cartToastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showCartToast = useCallback((msg: string) => {
    if (cartToastTimer.current) clearTimeout(cartToastTimer.current);
    setCartToast(msg);
    cartToastTimer.current = setTimeout(() => setCartToast(null), 2500);
  }, []);

  useEffect(() => { return () => { if (cartToastTimer.current) clearTimeout(cartToastTimer.current); }; }, []);

  const addToCart = useCallback((product: any): boolean => {
    if (!product || !product.sku) return false;
    const stock = product.available_stock ?? product.stock ?? 0;
    if (stock <= 0) return false;

    let added = true;
    setCart(prev => {
      const existing = prev.find((i: any) => i.sku === product.sku);
      if (existing) {
        if (existing.quantity >= stock) { added = false; return prev; }
        return prev.map((i: any) => i.sku === product.sku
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
    return added;
  }, []);

  const addProductAndNavigateToPos = useCallback((product: any) => {
    if (!product || !product.sku) { showCartToast("Invalid product."); return; }
    const stock = product.available_stock ?? product.stock ?? 0;
    if (stock <= 0) { showCartToast("This product is out of stock."); return; }
    const wasAdded = addToCart(product);
    if (wasAdded) {
      showCartToast("Product added to POS.");
      setActive("pos");
    } else {
      showCartToast("Maximum stock already in cart.");
    }
  }, [addToCart, showCartToast]);

  // Fetch notifications
  useEffect(() => {
    if (!user) return;
    const fetchNotifs = async () => {
      try {
        const [notifs, count] = await Promise.all([
          apiFetch<any[]>('/notifications?limit=30').catch(() => []),
          apiFetch<any>('/notifications/unread-count').catch(() => ({ count: 0 })),
        ]);
        setNotifications(Array.isArray(notifs) ? notifs : []);
        setUnreadCount(count?.count ?? 0);
      } catch { /* ignore */ }
    };
    fetchNotifs();
    const interval = setInterval(fetchNotifs, 30000);
    return () => clearInterval(interval);
  }, [user]);

  // Position notification dropdown
  useEffect(() => {
    if (!notifOpen || !notifTriggerRef.current) return;
    const updatePos = () => {
      const rect = notifTriggerRef.current?.getBoundingClientRect();
      if (rect) setNotifPos({ top: rect.bottom + 8, right: window.innerWidth - rect.right });
    };
    updatePos();
    window.addEventListener("scroll", updatePos, true);
    window.addEventListener("resize", updatePos);
    return () => { window.removeEventListener("scroll", updatePos, true); window.removeEventListener("resize", updatePos); };
  }, [notifOpen]);

  // Position profile dropdown
  useEffect(() => {
    if (!profileOpen || !profileTriggerRef.current) return;
    const updatePos = () => {
      const rect = profileTriggerRef.current?.getBoundingClientRect();
      if (rect) setProfilePos({ top: rect.bottom + 8, right: window.innerWidth - rect.right });
    };
    updatePos();
    window.addEventListener("scroll", updatePos, true);
    window.addEventListener("resize", updatePos);
    return () => { window.removeEventListener("scroll", updatePos, true); window.removeEventListener("resize", updatePos); };
  }, [profileOpen]);

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (notifOpen && notifPortalRef.current && !notifPortalRef.current.contains(e.target as Node) && !notifTriggerRef.current?.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (profileOpen && profilePortalRef.current && !profilePortalRef.current.contains(e.target as Node) && !profileTriggerRef.current?.contains(e.target as Node)) {
        setProfileOpen(false);
        setShowSignOutConfirm(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [notifOpen, profileOpen]);

  const handleMarkAllRead = async () => {
    try {
      await apiFetch('/notifications/read-all', { method: 'PUT' });
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
      setUnreadCount(0);
    } catch { /* ignore */ }
  };

  const handleClearAll = async () => {
    try {
      await apiFetch('/notifications/clear-all', { method: 'DELETE' });
      setNotifications([]);
      setUnreadCount(0);
    } catch { /* ignore */ }
  };

  const handleMarkRead = async (n: any) => {
    if (n.is_read) return;
    try {
      await apiFetch(`/notifications/${n.id}/read`, { method: 'PUT' });
      setNotifications(prev => prev.map(x => x.id === n.id ? { ...x, is_read: true } : x));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch { /* ignore */ }
  };

  const currentLabel = navItems.find(i => i.key === active)?.label ?? "Dashboard";

  const handleLogout = async () => { await logout(); };

  const renderPage = () => {
    switch (active) {
      case "dashboard": return <UserDashboard data={data} user={user} onAddToPos={addProductAndNavigateToPos} />;
      case "pos": return <UserPOS data={data} cart={cart} setCart={setCart} />;
      case "products": return <UserProducts data={data} onAddToPos={addProductAndNavigateToPos} />;
      case "orders": return <UserOrders data={data} user={user} />;
      case "transactions": return <UserTransactions data={data} user={user} />;
      case "profile": return <UserProfile />;
      default: return <UserDashboard data={data} user={user} onAddToPos={addProductAndNavigateToPos} />;
    }
  };

  // ─── Sidebar Content ─────────────────────────────────────────────────────
  const sidebarContent = (
    <>
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 pt-5 pb-4 justify-center">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
          style={{ background: "linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)", boxShadow: "0 4px 14px var(--primary-30)" }}>
          <Boxes size={18} className="text-white" />
        </div>
        {!collapsed && (
          <div className="overflow-hidden">
            <div className="text-sm font-bold text-white leading-tight tracking-tight whitespace-nowrap">MerchandiseMS</div>
            <div className="text-[10px] text-gray-400 leading-tight mt-0.5 tracking-wide whitespace-nowrap">Cashier Portal</div>
          </div>
        )}
      </div>

      {/* Nav Items */}
      <nav className="flex-1 overflow-y-auto py-3 px-2.5 space-y-0.5 custom-scrollbar" aria-label="User navigation">
        {(() => {
          let lastGroup = "";
          return navItems.map(({ key, icon: Icon, label, group }) => {
            const showGroup = group && group !== lastGroup;
            if (showGroup) lastGroup = group!;
            const isActive = active === key;
            return (
              <div key={key}>
                {showGroup && !collapsed && (
                  <div className="px-3 pt-5 pb-2 text-[10px] font-bold uppercase tracking-[0.12em]"
                    style={{ color: "rgba(255,255,255,0.25)" }}>
                    {group}
                  </div>
                )}
                <button onClick={() => { setActive(key); if (isMobile) setSidebarOpen(false); }}
                  aria-current={isActive ? "page" : undefined}
                  className={cx(
                    "sidebar-item relative w-full flex items-center gap-3 rounded-xl text-sm text-left group",
                    collapsed ? "px-0 py-2.5 justify-center" : "px-3 py-2.5",
                    isActive && "active"
                  )}
                  style={{
                    background: isActive ? `linear-gradient(135deg, ${V20} 0%, ${V10} 100%)` : "transparent",
                    color: isActive ? "#fff" : "var(--muted-foreground)",
                  }}>
                  {isActive && (
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-6 rounded-r-full"
                      style={{ background: "linear-gradient(180deg, var(--accent), var(--primary))" }} />
                  )}
                  <Icon size={18} style={{ color: isActive ? "#fff" : "var(--muted-foreground)", flexShrink: 0 }} />
                  {!collapsed && (
                    <span className="flex-1 text-[13px] font-semibold"
                      style={{ color: isActive ? "#fff" : "var(--muted-foreground)" }}>
                      {label}
                    </span>
                  )}
                  {isActive && !collapsed && (
                    <div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: "var(--accent)" }} />
                  )}
                  {collapsed && (
                    <div className="pointer-events-none absolute left-full ml-3 z-50 px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-all duration-200"
                      style={{ background: "var(--sidebar-color)", color: "#fff", boxShadow: "0 4px 16px rgba(0,0,0,0.4)", border: "1px solid var(--sidebar-border)" }}>
                      {label}
                    </div>
                  )}
                </button>
              </div>
            );
          });
        })()}

        {/* Sidebar spacer to push nav items up */}
        
      </nav>

      {/* Collapse toggle (desktop only) */}
      {!isMobile && (
        <div className="p-2.5" style={{ borderTop: "1px solid var(--sidebar-border)" }}>
          <button onClick={() => setCollapsed(!collapsed)}
            className="w-full flex items-center justify-center py-2.5 rounded-xl transition-all duration-200 hover:bg-white/10"
            style={{ color: "var(--muted-foreground)" }}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
            <div className="transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{ transform: collapsed ? "rotate(180deg)" : "rotate(0deg)" }}>
              <ChevronLeft size={16} />
            </div>
          </button>
        </div>
      )}
    </>
  );

  // ─── Notification Dropdown ────────────────────────────────────────────────
  const notifDropdown = notifOpen ? createPortal(
    <div ref={notifPortalRef} className="w-[340px] max-w-[calc(100vw-2rem)] rounded-2xl z-[9999] overflow-hidden animate-fade-in-up"
      style={{
        position: "fixed",
        top: notifPos.top,
        right: notifPos.right,
        background: "var(--card)",
        border: `1px solid ${BD}`,
        boxShadow: "0 20px 60px rgba(0,0,0,0.15), 0 4px 16px rgba(0,0,0,0.06)",
      }}>
      {/* Header */}
      <div className="px-5 py-4 flex items-center justify-between" style={{ borderBottom: `1px solid ${BD}` }}>
        <div className="flex items-center gap-2.5">
          <span className="text-sm font-bold" style={{ color: TX }}>Notifications</span>
          {unreadCount > 0 && (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full"
              style={{ background: "var(--primary-light)", color: V }}>
              {unreadCount}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          {unreadCount > 0 && (
            <button onClick={handleMarkAllRead} className="text-[11px] font-semibold rounded-lg px-2.5 py-1 transition-colors hover:opacity-80" style={{ color: V }}>
              Mark all read
            </button>
          )}
          <button onClick={handleClearAll} className="text-[11px] font-semibold rounded-lg px-2.5 py-1 transition-colors hover:opacity-80" style={{ color: ERROR }}>
            Clear all
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="max-h-[420px] overflow-y-auto custom-scrollbar">
        {notifications.length === 0 ? (
          <div className="px-5 py-12 flex flex-col items-center empty-state-premium">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-3"
              style={{ background: "var(--primary-light)" }}>
              <Bell size={24} style={{ color: V, opacity: 0.4 }} />
            </div>
            <div className="text-xs font-bold" style={{ color: TX }}>No notifications</div>
            <div className="text-[11px] mt-1" style={{ color: TX2 }}>You're all caught up!</div>
          </div>
        ) : (
          notifications.slice(0, 20).map((n, i) => (
            <div key={n.id || i}
              onClick={() => handleMarkRead(n)}
              className="flex items-start gap-3 px-5 py-3.5 cursor-pointer transition-all duration-150 hover:opacity-90"
              style={{
                borderBottom: i < Math.min(notifications.length, 20) - 1 ? `1px solid ${BD}` : undefined,
                background: !n.is_read ? "var(--primary-lighter)" : "transparent",
              }}>
              <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
                style={{ background: n.bg || "var(--primary-light)" }}>
                <Bell size={14} style={{ color: n.color || V }} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start gap-1.5">
                  <span className="text-xs font-semibold flex-1 leading-tight" style={{ color: TX, fontWeight: !n.is_read ? 700 : 500 }}>
                    {n.title}
                  </span>
                  {!n.is_read && <div className="w-2 h-2 rounded-full mt-0.5 shrink-0" style={{ background: V }} />}
                </div>
                {n.description && <div className="text-[11px] mt-0.5 leading-relaxed" style={{ color: TX2 }}>{n.description}</div>}
                <div className="text-[10px] mt-1.5 font-medium" style={{ color: "var(--muted-foreground)", opacity: 0.7 }}>{formatNotifTime(n.created_at)}</div>
              </div>
            </div>
          ))
        )}
      </div>

      {notifications.length > 0 && (
        <div className="px-5 py-3 text-center" style={{ borderTop: `1px solid ${BD}`, background: "var(--surface)" }}>
          <button onClick={() => { setActive("dashboard"); setNotifOpen(false); }}
            className="text-[11px] font-bold transition-colors hover:underline" style={{ color: V }}>
            View all notifications
          </button>
        </div>
      )}
    </div>,
    document.body
  ) : null;

  // ─── Profile Dropdown ─────────────────────────────────────────────────────
  const profileDropdown = profileOpen ? createPortal(
    <div ref={profilePortalRef} className="w-[220px] max-w-[calc(100vw-2rem)] z-[10000] animate-fade-in-up"
      style={{
        position: "fixed",
        top: profilePos.top,
        right: profilePos.right,
      }}>
      <div className="rounded-2xl overflow-hidden"
        style={{
          background: "var(--card)",
          border: `1px solid ${BD}`,
          boxShadow: "0 20px 60px rgba(0,0,0,0.15), 0 4px 16px rgba(0,0,0,0.06)",
        }}
        role="menu" aria-label="User menu">
        {/* User Info Header */}
        <div className="px-5 py-4" style={{ borderBottom: `1px solid ${BD}`, background: "linear-gradient(135deg, var(--primary-lighter) 0%, var(--primary-light) 100%)" }}>
          <div className="text-sm font-bold" style={{ color: TX }}>{user?.name || "User"}</div>
          <div className="text-[11px] mt-0.5 truncate" style={{ color: TX2 }}>{user?.email || ""}</div>
        </div>

        {/* Menu Items */}
        <div className="py-1.5">
          <button role="menuitem" onClick={() => { setProfileOpen(false); setActive("profile"); }}
            className="w-full flex items-center gap-3 px-5 py-2.5 text-sm text-left transition-colors hover:bg-gray-50"
            style={{ color: TX }}>
            <User size={15} style={{ color: TX2 }} />
            <span className="font-medium text-[13px]">My Profile</span>
          </button>
          <button role="menuitem" onClick={() => { setProfileOpen(false); setActive("profile"); }}
            className="w-full flex items-center gap-3 px-5 py-2.5 text-sm text-left transition-colors hover:bg-gray-50"
            style={{ color: TX }}>
            <Settings size={15} style={{ color: TX2 }} />
            <span className="font-medium text-[13px]">Account Settings</span>
          </button>
          <button role="menuitem" onClick={() => { setProfileOpen(false); setActive("profile"); }}
            className="w-full flex items-center gap-3 px-5 py-2.5 text-sm text-left transition-colors hover:bg-gray-50"
            style={{ color: TX }}>
            <Shield size={15} style={{ color: TX2 }} />
            <span className="font-medium text-[13px]">Change Password</span>
          </button>
        </div>

        <div style={{ borderTop: `1px solid ${BD}` }}>
          {!showSignOutConfirm ? (
            <button role="menuitem" onClick={() => setShowSignOutConfirm(true)}
              className="w-full flex items-center gap-3 px-5 py-3 text-sm text-left transition-colors hover:bg-red-50"
              style={{ color: ERROR }}>
              <LogOut size={15} />
              <span className="font-semibold text-[13px]">Sign Out</span>
            </button>
          ) : (
            <div className="px-5 py-4">
              <div className="text-[11px] font-semibold mb-3" style={{ color: TX }}>Sign out of your account?</div>
              <div className="flex items-center gap-2">
                <button onClick={() => setShowSignOutConfirm(false)}
                  className="flex-1 px-3 py-2 rounded-xl text-[11px] font-semibold border transition-colors hover:bg-gray-50"
                  style={{ borderColor: BD, color: TX2 }}>
                  Cancel
                </button>
                <button onClick={() => { setShowSignOutConfirm(false); setProfileOpen(false); handleLogout(); }}
                  className="flex-1 px-3 py-2 rounded-xl text-[11px] font-bold text-white transition-colors btn-ripple"
                  style={{ background: ERROR }}>
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  ) : null;

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: BG, fontFamily: "'Inter', sans-serif" }}>
      {/* ─── Desktop Sidebar ── */}
      {!isMobile && (
        <aside className="flex flex-col h-full shrink-0 sidebar-collapse overflow-hidden"
          style={{
            width: collapsed ? 72 : 250,
            background: "var(--sidebar-color)",
            boxShadow: "1px 0 0 var(--sidebar-border)",
          }}>
          {sidebarContent}
        </aside>
      )}

      {/* ─── Mobile Sidebar Overlay ── */}
      {isMobile && sidebarOpen && (
        <>
          <div className="fixed inset-0 z-40 animate-fade-in"
            style={{ background: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)" }}
            onClick={() => setSidebarOpen(false)} />
          <aside className="fixed inset-y-0 left-0 z-50 flex flex-col w-[270px] animate-slide-in-right"
            style={{ background: "var(--sidebar-color)", boxShadow: "4px 0 24px rgba(0,0,0,0.3)" }}>
            <div className="flex items-center justify-end p-2">
              <button onClick={() => setSidebarOpen(false)}
                className="p-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
                aria-label="Close sidebar">
                <X size={18} />
              </button>
            </div>
            {sidebarContent}
          </aside>
        </>
      )}

      {/* ─── Mobile Dropdown Backdrop ── */}
      {isMobile && (notifOpen || profileOpen) && (
        <div className="fixed inset-0 z-[9998] animate-fade-in"
          style={{ background: "rgba(0,0,0,0.3)", backdropFilter: "blur(2px)" }}
          onClick={() => { setNotifOpen(false); setProfileOpen(false); setShowSignOutConfirm(false); }} />
      )}

      {/* ─── Main Content ── */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">

        {/* ─── Top Navbar ── */}
        <header className="h-16 shrink-0 flex items-center gap-2 md:gap-4 px-3 md:px-6"
          style={{
            background: "var(--card)",
            borderBottom: `1px solid ${BD}`,
            boxShadow: "0 1px 4px rgba(0,0,0,0.02)",
          }}>

          {/* Mobile hamburger */}
          {isMobile && (
            <button onClick={() => setSidebarOpen(true)}
              className="p-2 -ml-1 rounded-xl hover:bg-gray-100 transition-colors"
              aria-label="Open navigation menu">
              <MenuIcon size={20} style={{ color: TX }} />
            </button>
          )}

          {/* Company Logo + Name (mobile only, since sidebar has it on desktop) */}
          {isMobile && (
            <div className="flex items-center gap-2.5 shrink-0">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center"
                style={{ background: "linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)" }}>
                <Boxes size={14} className="text-white" />
              </div>
            </div>
          )}

          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-sm shrink-0">
            {!isMobile && (
              <ChevronRight size={14} style={{ color: BD }} />
            )}
            <span className="font-bold text-[15px]" style={{ color: TX }}>{currentLabel}</span>
          </div>

          {/* Search Bar */}
          <div className="hidden md:flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 ml-4 flex-1 max-w-sm input-modern transition-all duration-200"
            style={{ background: "var(--input-background)", borderColor: BD }}>
            <Search size={15} style={{ color: TX2, flexShrink: 0 }} />
            <input placeholder="Search anything..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="bg-transparent text-sm focus:outline-none flex-1 placeholder:opacity-50" style={{ color: TX }}
              aria-label="Global search" />
          </div>

          <div className="ml-auto flex items-center gap-1.5 md:gap-2.5">
            {/* Live indicator */}
            <div className="hidden md:flex items-center gap-1.5 text-[11px] font-bold px-3 py-1.5 rounded-full"
              style={{ background: "var(--success-bg)", color: SUCCESS, border: "1px solid var(--success-border)" }}>
              <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: SUCCESS }} />
              Live
            </div>

            {/* Theme toggle */}
            <button onClick={() => setTheme(theme === "classic" ? "neo-motion" : theme === "neo-motion" ? "aurora-pro" : "classic")}
              className="w-9 h-9 rounded-xl flex items-center justify-center transition-colors hover:bg-gray-100"
              style={{ color: TX2 }}
              aria-label="Toggle theme">
              {theme === "aurora-pro" ? <Moon size={16} /> : <Sun size={16} />}
            </button>

            {/* Notification Bell */}
            <div className="relative">
              <button ref={notifTriggerRef}
                onClick={() => { setNotifOpen(!notifOpen); setProfileOpen(false); setShowSignOutConfirm(false); }}
                className={cx("notif-btn relative w-9 h-9 rounded-xl flex items-center justify-center transition-colors hover:bg-gray-100", unreadCount > 0 && "has-unread")}
                style={{ color: TX2 }}
                aria-label={`Notifications, ${unreadCount} unread`}>
                <Bell size={17} className="notif-bell-icon" />
                {unreadCount > 0 && (
                  <span className="notif-badge-dot absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] rounded-full flex items-center justify-center text-[9px] font-bold text-white px-1 border-2 border-white has-unread"
                    style={{ background: ERROR }}>
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </button>
              {notifDropdown}
            </div>

            {/* Profile Dropdown */}
            <div className="relative">
              <button ref={profileTriggerRef}
                onClick={() => { setProfileOpen(!profileOpen); setNotifOpen(false); setShowSignOutConfirm(false); }}
                className="flex items-center gap-2.5 pl-1.5 pr-2 py-1.5 rounded-xl transition-all hover:bg-gray-50"
                style={{ borderLeft: isMobile ? "none" : `1px solid ${BD}` }}>
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold shrink-0 avatar-ring-pulse"
                  style={{ background: "linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)", fontSize: 11 }}>
                  {(user?.name || "U").split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase()}
                </div>
                <div className="hidden md:block text-left">
                  <div className="text-[12px] font-bold leading-tight" style={{ color: TX }}>{user?.name || "User"}</div>
                  <div className="text-[10px] font-medium" style={{ color: TX2 }}>{user?.role || "Cashier"}</div>
                </div>
                <ChevronDown size={13} style={{ color: TX2, transition: "transform 0.2s", transform: profileOpen ? "rotate(180deg)" : "rotate(0deg)" }} />
              </button>
              {profileDropdown}
            </div>
          </div>
        </header>

        {/* ─── Page Content ── */}
        <main id="main-content" className="flex-1 overflow-y-auto overflow-x-hidden p-4 md:p-6 lg:p-8 custom-scrollbar">
          {data.loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="flex gap-2 loading-dots">
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: V }} />
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: V }} />
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: V }} />
              </div>
            </div>
          ) : (
            <div className="page-enter">
              {renderPage()}
            </div>
          )}
        </main>

        {/* Cart Toast */}
        {cartToast && (
          <div className="fixed top-5 right-5 z-[200] max-w-xs px-4 py-3 rounded-xl shadow-lg border flex items-center gap-2.5 animate-slide-in-right"
            style={{ background: "var(--success-bg)", borderColor: "var(--success-border)", color: SUCCESS }}>
            <CheckCircle size={15} className="shrink-0" />
            <span className="text-xs font-bold">{cartToast}</span>
          </div>
        )}
      </div>
    </div>
  );
}
