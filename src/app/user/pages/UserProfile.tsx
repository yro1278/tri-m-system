import { useState } from "react";
import { User, Mail, Phone, Shield, Save, CheckCircle, Camera, AtSign, Lock, Calendar, Settings, X } from "lucide-react";
import { useAuth } from "../../../lib/auth";
import { apiFetch } from "../../../lib/api";

const TX = "var(--foreground)";
const TX2 = "var(--muted-foreground)";
const BD = "var(--border)";
const V = "var(--primary)";
const VL = "var(--primary-light)";
const VLR = "var(--primary-lighter)";
const SUCCESS = "var(--success)";
const ERROR = "var(--error)";

export default function UserProfile() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || "",
    username: user?.username || "",
    email: user?.email || "",
    phone: user?.phone || "",
  });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [pwdForm, setPwdForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [pwdMsg, setPwdMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [changingPwd, setChangingPwd] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  const handleFieldChange = (field: string, value: string) => {
    setForm(prev => {
      const next = { ...prev, [field]: value };
      setHasChanges(
        next.name !== (user?.name || "") ||
        next.email !== (user?.email || "") ||
        next.phone !== (user?.phone || "")
      );
      return next;
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true); setMsg(null);
    try {
      const result = await apiFetch<any>("/auth/profile", { method: "PUT", body: JSON.stringify(form) });
      const updatedUser = result?.user || result?.data || { ...user, ...form };
      updateUser(updatedUser);
      setMsg({ type: "ok", text: "Profile updated successfully" });
      setHasChanges(false);
    } catch (err: any) { setMsg({ type: "err", text: err.message }); }
    setSaving(false);
  };

  const handleCancel = () => {
    setForm({
      name: user?.name || "",
      username: user?.username || "",
      email: user?.email || "",
      phone: user?.phone || "",
    });
    setHasChanges(false);
    setMsg(null);
  };

  const handlePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pwdForm.newPassword !== pwdForm.confirmPassword) { setPwdMsg({ type: "err", text: "Passwords do not match" }); return; }
    if (pwdForm.newPassword.length < 6) { setPwdMsg({ type: "err", text: "Password must be at least 6 characters" }); return; }
    setChangingPwd(true); setPwdMsg(null);
    try {
      await apiFetch("/auth/password", { method: "PUT", body: JSON.stringify({ currentPassword: pwdForm.currentPassword, newPassword: pwdForm.newPassword }) });
      setPwdMsg({ type: "ok", text: "Password changed successfully" });
      setPwdForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err: any) { setPwdMsg({ type: "err", text: err.message }); }
    setChangingPwd(false);
  };

  return (
    <div className="space-y-6 max-w-5xl animate-fade-in-up">

      {/* Header */}
      <div>
        <h1 className="text-lg font-bold" style={{ color: TX }}>Profile Settings</h1>
        <p className="text-[11px] mt-0.5" style={{ color: TX2 }}>Manage your account information and security</p>
      </div>

      {/* Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

        {/* ─── LEFT: Profile Info Card ──────────────────────────── */}
        <div className="lg:col-span-2 rounded-2xl border overflow-hidden" style={{ borderColor: BD, background: "var(--card)" }}>
          {/* Profile Header Banner */}
          <div className="relative h-28 overflow-hidden"
            style={{ background: "linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)" }}>
            <div className="absolute inset-0 opacity-10"
              style={{ backgroundImage: "radial-gradient(circle at 20% 50%, white 1px, transparent 1px), radial-gradient(circle at 80% 20%, white 1px, transparent 1px)", backgroundSize: "20px 20px" }} />
          </div>

          {/* Avatar + Info */}
          <div className="px-6 -mt-14 pb-6 flex flex-col items-center">
            {/* Large Avatar */}
            <div className="relative group">
              <div className="w-28 h-28 rounded-full flex items-center justify-center text-white font-bold text-4xl border-4 shadow-lg"
                style={{ borderColor: "var(--card)", background: "linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)" }}>
                {user?.avatar_url ? (
                  <img src={user.avatar_url} alt={user.name} className="w-28 h-28 rounded-full object-cover" />
                ) : (
                  (user?.name || "U").split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase()
                )}
              </div>
              {/* Hover overlay for photo upload */}
              <div className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center cursor-pointer">
                <Camera size={22} className="text-white mb-1" />
                <span className="text-[10px] font-bold text-white">Upload Photo</span>
              </div>
            </div>

            {/* Name + Role */}
            <div className="text-center mt-4 w-full">
              <div className="text-xl font-extrabold" style={{ color: TX }}>{user?.name || "User"}</div>
              <div className="flex items-center justify-center gap-2 mt-2">
                <span className="text-[10px] font-bold px-3 py-1 rounded-full"
                  style={{ background: VL, color: V }}>
                  {user?.role || "Cashier"}
                </span>
              </div>

              {/* Info Items */}
              <div className="mt-5 space-y-2.5 text-left w-full">
                <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl" style={{ background: "var(--surface)" }}>
                  <AtSign size={14} style={{ color: TX2 }} />
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold uppercase tracking-wider" style={{ color: TX2 }}>Username</div>
                    <div className="text-xs font-semibold truncate" style={{ color: TX }}>{user?.username || "N/A"}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl" style={{ background: "var(--surface)" }}>
                  <Mail size={14} style={{ color: TX2 }} />
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold uppercase tracking-wider" style={{ color: TX2 }}>Email</div>
                    <div className="text-xs font-semibold truncate" style={{ color: TX }}>{user?.email || "N/A"}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl" style={{ background: "var(--surface)" }}>
                  <Phone size={14} style={{ color: TX2 }} />
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold uppercase tracking-wider" style={{ color: TX2 }}>Contact Number</div>
                    <div className="text-xs font-semibold" style={{ color: TX }}>{user?.phone || "Not provided"}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl" style={{ background: "var(--surface)" }}>
                  <Calendar size={14} style={{ color: TX2 }} />
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider" style={{ color: TX2 }}>Joined</div>
                    <div className="text-xs font-semibold" style={{ color: TX }}>
                      {user?.created_at ? new Date(user.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : "N/A"}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ─── RIGHT: Settings Cards ────────────────────────────── */}
        <div className="lg:col-span-3 space-y-6">

          {/* Account Settings Card */}
          <div className="rounded-2xl border p-6" style={{ borderColor: BD, background: "var(--card)" }}>
            <div className="flex items-center gap-3 mb-5">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: VL }}>
                <Settings size={16} style={{ color: V }} />
              </div>
              <div>
                <h3 className="text-sm font-bold" style={{ color: TX }}>Account Settings</h3>
                <p className="text-[10px]" style={{ color: TX2 }}>Update your personal information</p>
              </div>
            </div>

            {msg && (
              <div className="mb-5 p-3.5 rounded-xl text-sm font-medium flex items-center gap-2.5 animate-fade-in border"
                style={{
                  background: msg.type === "ok" ? "var(--success-bg)" : "var(--error-bg)",
                  color: msg.type === "ok" ? SUCCESS : ERROR,
                  borderColor: msg.type === "ok" ? "var(--success-border)" : "var(--error-border)",
                }}>
                {msg.type === "ok" ? <CheckCircle size={15} /> : null}
                <span className="text-[12px] font-semibold">{msg.text}</span>
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold mb-1.5 uppercase tracking-wider" style={{ color: TX2 }}>Full Name</label>
                  <div className="relative">
                    <User size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: TX2 }} />
                    <input value={form.name} onChange={e => handleFieldChange("name", e.target.value)}
                      className="w-full pl-10 pr-4 py-3 rounded-xl border text-sm font-medium focus:outline-none input-modern"
                      style={{ borderColor: BD, color: TX, background: "var(--input-background)" }} required />
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-bold mb-1.5 uppercase tracking-wider" style={{ color: TX2 }}>Username</label>
                  <div className="relative">
                    <AtSign size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: TX2 }} />
                    <input value={form.username} readOnly
                      className="w-full pl-10 pr-4 py-3 rounded-xl border text-sm bg-gray-50 cursor-not-allowed font-medium"
                      style={{ borderColor: BD, color: TX2 }} />
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-bold mb-1.5 uppercase tracking-wider" style={{ color: TX2 }}>Email</label>
                  <div className="relative">
                    <Mail size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: TX2 }} />
                    <input type="email" value={form.email} onChange={e => handleFieldChange("email", e.target.value)}
                      className="w-full pl-10 pr-4 py-3 rounded-xl border text-sm font-medium focus:outline-none input-modern"
                      style={{ borderColor: BD, color: TX, background: "var(--input-background)" }} required />
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-bold mb-1.5 uppercase tracking-wider" style={{ color: TX2 }}>Contact Number</label>
                  <div className="relative">
                    <Phone size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: TX2 }} />
                    <input value={form.phone} onChange={e => handleFieldChange("phone", e.target.value)}
                      className="w-full pl-10 pr-4 py-3 rounded-xl border text-sm font-medium focus:outline-none input-modern"
                      style={{ borderColor: BD, color: TX, background: "var(--input-background)" }} placeholder="Optional" />
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3 pt-1">
                <button type="submit" disabled={saving || !hasChanges}
                  className="flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold text-white disabled:opacity-50 btn-primary-modern btn-ripple transition-all duration-200">
                  <Save size={14} /> {saving ? "Saving..." : "Save Changes"}
                </button>
                {hasChanges && (
                  <button type="button" onClick={handleCancel}
                    className="flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold border transition-all duration-200 hover:bg-gray-50"
                    style={{ borderColor: BD, color: TX2 }}>
                    <X size={14} /> Cancel
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Change Password Card */}
          <div className="rounded-2xl border p-6" style={{ borderColor: BD, background: "var(--card)" }}>
            <div className="flex items-center gap-3 mb-5">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: VL }}>
                <Shield size={16} style={{ color: V }} />
              </div>
              <div>
                <h3 className="text-sm font-bold" style={{ color: TX }}>Change Password</h3>
                <p className="text-[10px]" style={{ color: TX2 }}>Update your account password</p>
              </div>
            </div>

            {pwdMsg && (
              <div className="mb-5 p-3.5 rounded-xl text-sm font-medium flex items-center gap-2.5 animate-fade-in border"
                style={{
                  background: pwdMsg.type === "ok" ? "var(--success-bg)" : "var(--error-bg)",
                  color: pwdMsg.type === "ok" ? SUCCESS : ERROR,
                  borderColor: pwdMsg.type === "ok" ? "var(--success-border)" : "var(--error-border)",
                }}>
                {pwdMsg.type === "ok" ? <CheckCircle size={15} /> : null}
                <span className="text-[12px] font-semibold">{pwdMsg.text}</span>
              </div>
            )}

            <form onSubmit={handlePassword} className="space-y-3.5">
              <div>
                <label className="block text-[10px] font-bold mb-1.5 uppercase tracking-wider" style={{ color: TX2 }}>Current Password</label>
                <div className="relative">
                  <Lock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: TX2 }} />
                  <input type="password" placeholder="Enter current password"
                    value={pwdForm.currentPassword} onChange={e => setPwdForm({ ...pwdForm, currentPassword: e.target.value })}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border text-sm font-medium focus:outline-none input-modern"
                    style={{ borderColor: BD, color: TX, background: "var(--input-background)" }} required />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[10px] font-bold mb-1.5 uppercase tracking-wider" style={{ color: TX2 }}>New Password</label>
                  <div className="relative">
                    <Lock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: TX2 }} />
                    <input type="password" placeholder="Enter new password"
                      value={pwdForm.newPassword} onChange={e => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
                      className="w-full pl-10 pr-4 py-3 rounded-xl border text-sm font-medium focus:outline-none input-modern"
                      style={{ borderColor: BD, color: TX, background: "var(--input-background)" }} required />
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-bold mb-1.5 uppercase tracking-wider" style={{ color: TX2 }}>Confirm New Password</label>
                  <div className="relative">
                    <Lock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: TX2 }} />
                    <input type="password" placeholder="Confirm new password"
                      value={pwdForm.confirmPassword} onChange={e => setPwdForm({ ...pwdForm, confirmPassword: e.target.value })}
                      className="w-full pl-10 pr-4 py-3 rounded-xl border text-sm font-medium focus:outline-none input-modern"
                      style={{ borderColor: BD, color: TX, background: "var(--input-background)" }} required />
                  </div>
                </div>
              </div>
              <button type="submit" disabled={changingPwd}
                className="flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold text-white disabled:opacity-50 btn-primary-modern btn-ripple transition-all duration-200">
                <Lock size={14} /> {changingPwd ? "Changing..." : "Change Password"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
