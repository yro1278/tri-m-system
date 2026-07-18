import { useState } from "react";
import { Boxes, AlertTriangle } from "lucide-react";
import { useAuth } from "../../lib/auth";

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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
      <div className="absolute inset-0" style={{ background: "linear-gradient(135deg, #0F0F14 0%, #1a1025 30%, #1e1030 60%, #0F0F14 100%)" }} />
      <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full opacity-20 animate-float" style={{ background: "radial-gradient(circle, #5B21B6 0%, transparent 70%)" }} />
      <div className="absolute bottom-[-15%] right-[-5%] w-[400px] h-[400px] rounded-full opacity-15 animate-float" style={{ background: "radial-gradient(circle, #7C3AED 0%, transparent 70%)", animationDelay: "1.5s" }} />
      <div className="absolute inset-0 opacity-[0.03]"
        style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)", backgroundSize: "40px 40px" }} />

      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8 animate-fade-in-up">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5" style={{ background: "linear-gradient(135deg, #5B21B6 0%, #7C3AED 100%)", boxShadow: "0 8px 32px rgba(91, 33, 182, 0.4)" }}>
            <Boxes size={28} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">MerchandiseMS</h1>
          <p className="text-sm mt-2" style={{ color: "var(--muted-foreground)" }}>Sign in to your management dashboard</p>
        </div>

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
            <p className="text-xs text-center" style={{ color: "var(--muted-foreground)" }}>Admin: s.laurent@company.com / password123</p>
            <p className="text-xs text-center mt-1" style={{ color: "var(--muted-foreground)" }}>User: tyrone@company.com / 123456</p>
          </div>
        </div>

        <p className="text-center text-xs mt-6" style={{ color: "var(--muted-foreground)" }}>
          MerchandiseMS SME Edition v2.1
        </p>
      </div>
    </div>
  );
}
