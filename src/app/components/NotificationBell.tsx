import { useState, useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell, AlertTriangle, CheckCircle, Truck, Brain, Package,
  DollarSign, Star, FileText, UserPlus, ShieldCheck, Download,
  Users, ClipboardList, ShoppingBag, Activity, Inbox,
} from "lucide-react";

const V = "var(--primary)";
const VL = "var(--primary-light)";
const BD = "var(--border)";
const TX = "var(--foreground)";
const TX2 = "var(--muted-foreground)";
const ERROR = "var(--error)";

const ICON_MAP: Record<string, React.ComponentType<any>> = {
  AlertTriangle, CheckCircle, Truck, Brain, Package, DollarSign,
  Star, FileText, UserPlus, ShieldCheck, Download, Bell, Users,
  ClipboardList, ShoppingBag, Activity,
};

function getIconComponent(name: string) {
  return ICON_MAP[name] || Bell;
}

function formatNotifTime(dateStr: string) {
  if (!dateStr) return "";
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hour${hrs > 1 ? "s" : ""} ago`;
  const days = Math.floor(hrs / 24);
  return `${days} day${days > 1 ? "s" : ""} ago`;
}

/*
  Realistic bell-ring keyframes.
  The bell pivots from "top center" and swings back-and-forth with
  decaying amplitude over ~1.5 s, mimicking a real physical bell.
  Degrees: 0 → 22 → -19 → 14 → -10 → 7 → -4 → 2 → 0
*/
const BELL_RING_KEYFRAMES = [0, 22, -19, 14, -10, 7, -4, 2, 0];
const RING_DURATION = 1.5;

interface NotificationBellProps {
  notifications: any[];
  unreadCount: number;
  notifLoading: boolean;
  notifOpen: boolean;
  setNotifOpen: (v: boolean) => void;
  setActive: (v: any) => void;
  handleMarkAllRead: () => void;
  handleClearAll: () => void;
  handleNotificationClick: (n: any) => void;
  prevUnreadCount: number;
}

export default function NotificationBell({
  notifications,
  unreadCount,
  notifLoading,
  notifOpen,
  setNotifOpen,
  setActive,
  handleMarkAllRead,
  handleClearAll,
  handleNotificationClick,
  prevUnreadCount,
}: NotificationBellProps) {
  const prevCountRef = useRef(unreadCount);
  const [isRinging, setIsRinging] = useState(false);
  const ringTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [badgeBounce, setBadgeBounce] = useState(false);
  const notifTriggerRef = useRef<HTMLButtonElement>(null);
  const notifPortalRef = useRef<HTMLDivElement>(null);
  const [notifPos, setNotifPos] = useState<{ top: number; right: number }>({ top: 0, right: 0 });

  const startRing = useCallback(() => {
    if (ringTimerRef.current) clearTimeout(ringTimerRef.current);
    setIsRinging(true);
    setBadgeBounce(true);
    ringTimerRef.current = setTimeout(() => {
      setIsRinging(false);
      setBadgeBounce(false);
      ringTimerRef.current = null;
    }, RING_DURATION * 1000 + 200);
  }, []);

  useEffect(() => {
    if (unreadCount > prevCountRef.current) {
      startRing();
    }
    prevCountRef.current = unreadCount;
  }, [unreadCount, startRing]);

  useEffect(() => {
    return () => {
      if (ringTimerRef.current) clearTimeout(ringTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!notifOpen || !notifTriggerRef.current) return;
    const updatePos = () => {
      const rect = notifTriggerRef.current?.getBoundingClientRect();
      if (rect) setNotifPos({ top: rect.bottom + 8, right: window.innerWidth - rect.right });
    };
    updatePos();
    window.addEventListener("scroll", updatePos, true);
    window.addEventListener("resize", updatePos);
    return () => {
      window.removeEventListener("scroll", updatePos, true);
      window.removeEventListener("resize", updatePos);
    };
  }, [notifOpen]);

  return (
    <div className="relative">
      {/* Bell Button */}
      <motion.button
        ref={notifTriggerRef}
        onClick={() => setNotifOpen(!notifOpen)}
        aria-expanded={notifOpen}
        aria-label={`Notifications${notifOpen ? " (open)" : ""}${unreadCount > 0 ? `, ${unreadCount} unread` : ""}`}
        className="relative w-9 h-9 rounded-xl flex items-center justify-center"
        style={{ color: TX2 }}
        whileHover={{ scale: 1.08, backgroundColor: "rgba(0,0,0,0.04)" }}
        whileTap={{ scale: 0.92 }}
        transition={{ type: "spring", stiffness: 400, damping: 20 }}
      >
        {/* Soft glow behind bell during ring */}
        <AnimatePresence>
          {isRinging && (
            <motion.span
              key="ring-glow"
              className="absolute inset-[-4px] rounded-xl pointer-events-none"
              style={{ background: `radial-gradient(circle, var(--error-bg) 0%, transparent 70%)` }}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.25 }}
            />
          )}
        </AnimatePresence>

        {/* Bell icon with realistic ring */}
        <motion.span
          className="inline-flex relative z-10"
          style={{ transformOrigin: "top center" }}
          animate={
            isRinging
              ? { rotate: BELL_RING_KEYFRAMES }
              : { rotate: 0 }
          }
          transition={
            isRinging
              ? {
                  rotate: {
                    duration: RING_DURATION,
                    ease: [0.36, 0.07, 0.19, 0.97],
                    times: BELL_RING_KEYFRAMES.map((_, i) => i / (BELL_RING_KEYFRAMES.length - 1)),
                  },
                }
              : { type: "spring", stiffness: 200, damping: 15 }
          }
        >
          <Bell size={16} />
        </motion.span>

        {/* Unread Badge */}
        <AnimatePresence>
          {unreadCount > 0 && (
            <motion.span
              key={`badge-${unreadCount}`}
              className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] rounded-full flex items-center justify-center text-[9px] font-bold text-white px-1 border-2 border-white"
              style={{ background: ERROR }}
              initial={{ scale: 0, opacity: 0 }}
              animate={
                badgeBounce
                  ? { scale: [0, 1.35, 0.85, 1.08, 1], opacity: 1 }
                  : { scale: 1, opacity: 1 }
              }
              exit={{ scale: 0, opacity: 0 }}
              transition={{ type: "spring", stiffness: 500, damping: 22 }}
            >
              {unreadCount > 99 ? "99+" : unreadCount}
            </motion.span>
          )}
        </AnimatePresence>

        {/* Single pulse ring that lives only during the ring */}
        <AnimatePresence>
          {isRinging && (
            <motion.span
              key="ring-pulse"
              className="absolute inset-0 rounded-xl pointer-events-none"
              style={{ border: `2px solid ${ERROR}` }}
              initial={{ opacity: 0, scale: 1 }}
              animate={{ opacity: [0, 0.35, 0], scale: [1, 1.4, 1.6] }}
              exit={{ opacity: 0, scale: 1 }}
              transition={{ duration: RING_DURATION, ease: "easeOut" }}
            />
          )}
        </AnimatePresence>
      </motion.button>

      {/* Dropdown */}
      <AnimatePresence>
        {notifOpen && (
          <>
            {/* Backdrop for mobile */}
            <motion.div
              className="fixed inset-0 z-40 md:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setNotifOpen(false)}
            />

            {createPortal(
              <motion.div
                ref={notifPortalRef}
                className="w-80 bg-white rounded-2xl z-[9999] overflow-hidden"
                style={{
                  position: "fixed",
                  top: notifPos.top,
                  right: notifPos.right,
                  border: `1px solid ${BD}`,
                  boxShadow: "0 20px 60px rgba(0,0,0,0.12), 0 4px 16px rgba(0,0,0,0.06)",
                }}
                initial={{ opacity: 0, scale: 0.92, y: -8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.92, y: -8 }}
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
              >
              {/* Header */}
              <div className="px-4 py-3 flex items-center justify-between" style={{ borderBottom: `1px solid ${BD}` }}>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold" style={{ color: TX }}>Notifications</span>
                  {unreadCount > 0 && (
                    <motion.span
                      key={unreadCount}
                      initial={{ scale: 0.5 }}
                      animate={{ scale: 1 }}
                      className="text-[10px] font-bold px-1.5 py-0.5 rounded-full"
                      style={{ background: VL, color: V }}
                    >
                      {unreadCount}
                    </motion.span>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  {unreadCount > 0 && (
                    <motion.button
                      onClick={handleMarkAllRead}
                      className="text-[10px] font-semibold rounded-lg px-2 py-1"
                      style={{ color: V }}
                      whileHover={{ scale: 1.05, backgroundColor: "var(--primary-10)" }}
                      whileTap={{ scale: 0.95 }}
                    >
                      Mark all read
                    </motion.button>
                  )}
                  <motion.button
                    onClick={handleClearAll}
                    className="text-[10px] font-semibold rounded-lg px-2 py-1"
                    style={{ color: ERROR }}
                    whileHover={{ scale: 1.05, backgroundColor: "var(--error-bg)" }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Clear all
                  </motion.button>
                </div>
              </div>

              {/* Content */}
              <div className="max-h-[400px] overflow-y-auto" style={{ scrollbarWidth: "thin", scrollbarColor: `${BD} transparent` }}>
                {notifLoading && notifications.length === 0 ? (
                  <LoadingState />
                ) : notifications.length === 0 ? (
                  <EmptyState />
                ) : (
                  <motion.div
                    variants={{ show: { transition: { staggerChildren: 0.04 } } }}
                    initial="hidden"
                    animate="show"
                  >
                    <AnimatePresence mode="popLayout">
                      {notifications.map((n, i) => (
                        <NotificationItem
                          key={n.id || i}
                          notification={n}
                          index={i}
                          isLast={i === notifications.length - 1}
                          onClick={() => handleNotificationClick(n)}
                        />
                      ))}
                    </AnimatePresence>
                  </motion.div>
                )}
              </div>

              {/* Footer */}
              {notifications.length > 0 && (
                <motion.div
                  className="px-4 py-2.5 text-center border-t"
                  style={{ borderColor: BD, background: "var(--surface)" }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                >
                  <motion.button
                    onClick={() => {
                      setActive("dashboard");
                      setNotifOpen(false);
                    }}
                    className="text-[10px] font-semibold transition-colors hover:underline"
                    style={{ color: V }}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                  >
                    View all notifications
                  </motion.button>
                </motion.div>
              )}
            </motion.div>,
              document.body
            )}
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ─── Notification Item ────────────────────────────────────────────────────── */

function NotificationItem({
  notification,
  index,
  isLast,
  onClick,
}: {
  notification: any;
  index: number;
  isLast: boolean;
  onClick: () => void;
}) {
  const n = notification;
  const IconComp = getIconComponent(n.icon);
  const isUnread = !n.is_read;

  return (
    <motion.div
      layout
      variants={{
        hidden: { opacity: 0, x: 20, scale: 0.96 },
        show: {
          opacity: 1,
          x: 0,
          scale: 1,
          transition: { type: "spring", stiffness: 400, damping: 28 },
        },
        exit: {
          opacity: 0,
          x: -20,
          scale: 0.96,
          transition: { duration: 0.2 },
        },
      }}
      exit="exit"
      onClick={onClick}
      className="flex items-start gap-3 px-4 py-3 cursor-pointer"
      style={{
        borderBottom: isLast ? "none" : `1px solid ${BD}`,
        background: isUnread ? "var(--primary-lighter)" : "transparent",
      }}
      whileHover={{
        backgroundColor: isUnread ? "var(--primary-light)" : "rgba(0,0,0,0.02)",
        transition: { duration: 0.15 },
      }}
      whileTap={{ scale: 0.985, transition: { duration: 0.1 } }}
    >
      {/* Icon */}
      <motion.div
        className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
        style={{ background: n.bg }}
        whileHover={{ scale: 1.1, rotate: 5 }}
        transition={{ type: "spring", stiffness: 400, damping: 15 }}
      >
        <IconComp size={14} style={{ color: n.color }} />
      </motion.div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start gap-1">
          <motion.span
            className="text-xs font-semibold flex-1 leading-tight"
            style={{ color: TX }}
            animate={isUnread ? { fontWeight: 700 } : { fontWeight: 500 }}
            transition={{ duration: 0.3 }}
          >
            {n.title}
          </motion.span>
          <AnimatePresence>
            {isUnread && (
              <motion.div
                key={`dot-${n.id}`}
                className="w-2 h-2 rounded-full mt-0.5 shrink-0"
                style={{ background: V }}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                transition={{ type: "spring", stiffness: 500, damping: 20 }}
              />
            )}
          </AnimatePresence>
        </div>
        {n.description && (
          <div className="text-[10px] mt-0.5 leading-relaxed" style={{ color: TX2 }}>
            {n.description}
          </div>
        )}
        <div className="text-[10px] mt-1" style={{ color: BD }}>
          {formatNotifTime(n.created_at)}
        </div>
      </div>
    </motion.div>
  );
}

/* ─── Loading State ────────────────────────────────────────────────────────── */

function LoadingState() {
  return (
    <div className="px-4 py-8 flex flex-col items-center gap-3">
      <div className="flex gap-1.5">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="w-2 h-2 rounded-full"
            style={{ background: V }}
            animate={{
              y: [0, -8, 0],
              opacity: [0.4, 1, 0.4],
            }}
            transition={{
              duration: 0.8,
              repeat: Infinity,
              delay: i * 0.15,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>
      <div className="text-xs font-medium" style={{ color: TX2 }}>
        Loading notifications…
      </div>
    </div>
  );
}

/* ─── Empty State ──────────────────────────────────────────────────────────── */

function EmptyState() {
  return (
    <motion.div
      className="px-4 py-10 flex flex-col items-center"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
    >
      <motion.div
        className="w-16 h-16 rounded-2xl flex items-center justify-center mb-3"
        style={{ background: VL }}
        animate={{ y: [0, -4, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
      >
        <Inbox size={28} style={{ color: V, opacity: 0.6 }} />
      </motion.div>
      <div className="text-xs font-semibold" style={{ color: TX }}>
        No notifications
      </div>
      <div className="text-[10px] mt-0.5" style={{ color: TX2 }}>
        You're all caught up!
      </div>
    </motion.div>
  );
}
