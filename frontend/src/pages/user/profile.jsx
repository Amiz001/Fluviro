import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import Toast from "../../components/Toast.jsx";
import { useAuth } from "../../hooks/useAuth";
import Sidebar from "../../components/Sidebar.jsx";
import { userAPI } from "../../services/api"; 

const Icon = ({ name, size = 16, color = "currentColor" }) => {
  const s = { width: size, height: size, flexShrink: 0 };
  const p = { fill: "none", stroke: color, strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" };
  const icons = {
    edit:     <svg style={s} viewBox="0 0 24 24" {...p}><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
    close:    <svg style={s} viewBox="0 0 24 24" {...p}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
    check:    <svg style={s} viewBox="0 0 24 24" {...p}><polyline points="20 6 9 17 4 12"/></svg>,
    shield:   <svg style={s} viewBox="0 0 24 24" {...p}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
    trash:    <svg style={s} viewBox="0 0 24 24" {...p}><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>,
    mail:     <svg style={s} viewBox="0 0 24 24" {...p}><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>,
    pin:      <svg style={s} viewBox="0 0 24 24" {...p}><path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>,
    camera:   <svg style={s} viewBox="0 0 24 24" {...p}><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h4l2-2h6l2 2h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>,
    lock:     <svg style={s} viewBox="0 0 24 24" {...p}><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>,
    drop:     <svg style={s} viewBox="0 0 24 24" {...p}><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>,
    eye:      <svg style={s} viewBox="0 0 24 24" {...p}><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>,
    eyeOff:   <svg style={s} viewBox="0 0 24 24" {...p}><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>,
    user:     <svg style={s} viewBox="0 0 24 24" {...p}><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg>,
  };
  return icons[name] ?? null;
};

const AVATAR_COLORS = ["#fbcfe8","#6ee7b7","#93c5fd","#fcd34d","#c4b5fd","#fdba74","#86efac","#67e8f9"];
const avatarBg = (email = "") => AVATAR_COLORS[email.charCodeAt(0) % AVATAR_COLORS.length];

// Reusable Modal
function Modal({ open, onClose, gradientTitle, gradientSub, iconName, children }) {
  if (!open) return null;
  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1C1C]/55"
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden">
        <div
          className="flex items-center gap-3.5 px-6 py-5"
          style={{ background: "linear-gradient(135deg,#001a40 0%,#00377F 100%)" }}
        >
          <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center flex-shrink-0">
            <Icon name={iconName} size={18} color="white" />
          </div>
          <div className="flex-1">
            <p className="text-white font-bold text-sm">{gradientTitle}</p>
            <p className="text-blue-300 text-xs">{gradientSub}</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
          >
            <Icon name="close" size={13} color="white" />
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>,
    document.body,
  );
}

// Shared input style
const inputCls = "w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-[#1C1C1C] outline-none focus:border-[#2695EB] focus:ring-2 focus:ring-[#2695EB]/10 transition-all";
const labelCls = "text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1.5 block";

// Password field with show/hide toggle 
function PasswordInput({ placeholder, value, onChange }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input
        type={show ? "text" : "password"}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className={inputCls}
        style={{ paddingRight: "2.5rem" }}
      />
      <button type="button" onClick={() => setShow(p => !p)}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#2695EB] transition-colors">
        <Icon name={show ? "eyeOff" : "eye"} size={15} />
      </button>
    </div>
  );
}

// Action button row
function ModalActions({
  onCancel,
  onConfirm,
  confirmLabel,
  confirmIcon,
  danger,
  confirmDisabled,
}) {
  return (
    <div className="flex gap-2.5 mt-5">
      <button
        type="button"
        onClick={onCancel}
        className="flex-1 py-2.5 rounded-xl border-2 border-gray-200 text-sm font-semibold text-gray-500 hover:border-gray-300 transition-colors">
        Cancel
      </button>
      <button
        type="button"
        onClick={onConfirm}
        disabled={confirmDisabled}
        className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white flex items-center justify-center gap-2 transition-colors"
        style={danger
          ? { background: "#ef4444" }
          : { background: "linear-gradient(135deg,#2695EB,#00377F)" }
        }>
        <Icon name={confirmIcon} size={14} color="white" />
        {confirmLabel}
      </button>
    </div>
  );
}

// Detail row
function DetailRow({ label, value }) {
  return (
    <div className="flex justify-between items-center py-3 border-b border-gray-50 last:border-0">
      <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">{label}</span>
      <span className="text-sm font-semibold text-[#1C1C1C]">{value || "—"}</span>
    </div>
  );
}

// Main component
export default function Profile() {
  const { user, setUser } = useAuth(); 

  const [toast, setToast] = useState(null);
  const [avatar, setAvatar] = useState(null);
  const [saving, setSaving] = useState(0);
  const [collapsed, setCollapsed] = useState(false);

  const [showEdit, setShowEdit] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const [form, setForm] = useState({ fname:"", lname:"", email:"", age:"", role:"", location:"", passwordChangedAt: null });
  const [draft, setDraft] = useState({});
  const [passwordData, setPasswordData] = useState({ current:"", newPass:"", confirm:"" });
  const [updatingPassword, setUpdatingPassword] = useState(false);

  useEffect(() => {
    if (user) { setForm(user); setDraft(user); }
  }, [user]);

  // Fetch savings via axiosInstance (token auto-attached)
  useEffect(() => {
    const fetchSaving = async () => {
      try {
        const res = await userAPI.getMySaving();
        setSaving(res.data.savings);
      } catch (err) {
        console.log("Error fetching savings", err);
      }
    };
    fetchSaving();
  }, []);

  const initials = `${form?.fname?.[0] || ""}${form?.lname?.[0] || ""}`.toUpperCase();
  const profileImageSrc = avatar || form?.profilePhoto;
  const isAdminUser = String(form?.role || "").toLowerCase() === "admin";

  // Save profile (token auto-attached by axiosInstance) 
  const handleSave = async () => {
    try {
      const payload = {
        fname: draft?.fname ?? "",
        lname: draft?.lname ?? "",
        age: draft?.age ?? null,
        no_of_family: draft?.no_of_family ?? null,
        location: draft?.location ?? "",
      };

      const res = await userAPI.updateProfile(payload);
      setForm(res.data.user);
      setDraft(res.data.user);
      setUser(res.data.user);
      setShowEdit(false);
      setToast("Profile updated successfully");
    } catch (err) {
      setToast(err.response?.data?.message || "Error updating profile");
    }
  };

  // Change password (token auto-attached by axiosInstance)
  const handlePasswordUpdate = async () => {
    if (!passwordData.current || !passwordData.newPass || !passwordData.confirm) {
      setToast("Please fill all password fields");
      return;
    }

    if (passwordData.newPass !== passwordData.confirm) {
      setToast("Passwords do not match");
      return;
    }

    try {
      setUpdatingPassword(true);
      await userAPI.changePassword({        
        currentPassword: passwordData.current,
        newPassword: passwordData.newPass,
      });
      setToast("Password updated successfully");
      setShowPassword(false);
      setForm(prev => ({ ...prev, passwordChangedAt: new Date() }));
      setPasswordData({ current:"", newPass:"", confirm:"" });
    } catch (err) {
      setToast(err.response?.data?.message || "Error updating password");
    } finally {
      setUpdatingPassword(false);
    }
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Instant local preview
    const reader = new FileReader();
    reader.onload = () => setAvatar(reader.result);
    reader.readAsDataURL(file);

    // Upload to backend → Cloudinary
    try {
      const formData = new FormData();
      formData.append("profilePhoto", file);
      const res = await userAPI.updateProfileImage(formData);
      setForm(prev => ({ ...prev, profilePhoto: res.data.user.profilePhoto }));
      setDraft(prev => ({ ...prev, profilePhoto: res.data.user.profilePhoto }));
      setUser(prev => ({ ...(prev || {}), profilePhoto: res.data.user.profilePhoto }));
      setAvatar(null);
      setToast("Profile photo updated!");
    } catch (err) {
      setToast(err.response?.data?.message || "Failed to upload photo");
    }
  };

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: "#F1F2FC" }}>
      {/* ── MAIN ── */}
      <main className="flex-1 overflow-y-auto p-7 flex flex-col gap-5">

        {/* ── HERO CARD ── */}
        <div className="rounded-3xl p-7 text-white"
          style={{ background: "linear-gradient(135deg,#001a40 0%,#00377F 70%,#2695EB 100%)" }}>
          <div className="flex items-center gap-6">

            {/* Avatar */}
            <div className="relative flex-shrink-0">
              <div className="w-[88px] h-[88px] rounded-[22px] flex items-center justify-center overflow-hidden"
                style={{ background: profileImageSrc ? "transparent" : avatarBg(form.email), border: "3px solid rgba(255,255,255,0.25)" }}>
                {profileImageSrc
                  ? <img src={profileImageSrc} className="w-full h-full object-cover" alt="avatar" />
                  : <span className="text-2xl font-bold tracking-wide text-white">{initials}</span>}
              </div>
              <label htmlFor="avatar-upload"
                className="absolute inset-0 rounded-[22px] flex items-center justify-center cursor-pointer opacity-0 hover:opacity-100 transition-opacity"
                style={{ background: "rgba(0,0,0,0.45)" }}>
                <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center">
                  <Icon name="camera" size={15} color="white" />
                </div>
                <input id="avatar-upload" type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
              </label>
            </div>

            {/* Info */}
            <div className="flex flex-col gap-1.5 flex-1">
              <div className="flex items-center gap-3">
                <h2 className="text-2xl font-bold text-white leading-tight">{form.fname} {form.lname}</h2>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full"
                  style={{ background: "rgba(255,255,255,0.15)", color: "rgba(255,255,255,0.9)" }}>
                  {form.role}
                </span>
              </div>
              <div className="flex gap-5 text-xs" style={{ color: "rgba(255,255,255,0.6)" }}>
                <span className="flex items-center gap-1.5">
                  <Icon name="mail" size={12} color="rgba(255,255,255,0.6)" /> {form.email}
                </span>
                {form.location && (
                  <span className="flex items-center gap-1.5">
                    <Icon name="pin" size={12} color="rgba(255,255,255,0.6)" /> {form.location}
                  </span>
                )}
                {form.age && (
                  <span className="flex items-center gap-1.5">
                    <Icon name="user" size={12} color="rgba(255,255,255,0.6)" /> Age {form.age}
                  </span>
                )}
              </div>
            </div>

            {/* Edit button */}
            <button onClick={() => setShowEdit(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all flex-shrink-0"
              style={{ border: "1.5px solid rgba(255,255,255,0.3)", background: "rgba(255,255,255,0.1)", color: "#fff" }}>
              <Icon name="edit" size={13} color="white" />
              Edit Profile
            </button>
          </div>
        </div>

        {/*  GRID  */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

          {/* Personal Details */}
          <div className="bg-white rounded-2xl p-6" style={{ border: "1px solid #E8EAF2" }}>
            <div className="flex items-center gap-2 mb-5">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: "#E6EAFF" }}>
                <Icon name="user" size={14} color="#2695EB" />
              </div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400">Personal Details</h3>
            </div>
            <DetailRow label="First Name"  value={form.fname} />
            <DetailRow label="Last Name"   value={form.lname} />
            <DetailRow label="Email"       value={form.email} />
            <DetailRow label="Age"         value={form.age} />
            <DetailRow label="Location"    value={form.location} />
          </div>

          {/* Security */}
          <div className="bg-white rounded-2xl p-6" style={{ border: "1px solid #E8EAF2" }}>
            <div className="flex items-center gap-2 mb-5">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: "#E6EAFF" }}>
                <Icon name="shield" size={14} color="#2695EB" />
              </div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400">Security</h3>
            </div>

            <div className="flex justify-between items-center py-3 border-b border-gray-50">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Password</span>
              <span className="text-sm font-bold tracking-widest text-[#1C1C1C]">••••••••</span>
            </div>
            <div className="flex justify-between items-center py-3 border-b border-gray-50">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Last Changed</span>
              <span className="text-sm font-semibold text-gray-400">
                {form.passwordChangedAt ? new Date(form.passwordChangedAt).toLocaleDateString() : "Never"}
              </span>
            </div>

            <button onClick={() => setShowPassword(true)}
              className="mt-5 w-full py-2.5 text-sm font-semibold rounded-xl text-white flex items-center justify-center gap-2 transition-colors"
              style={{ background: "linear-gradient(135deg,#2695EB,#00377F)" }}>
              <Icon name="lock" size={14} color="white" />
              Change Password
            </button>

            <div className="my-4 border-t border-gray-100" />

            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-[#1C1C1C]">Delete Account</p>
                <p className="text-xs text-gray-400 mt-0.5">Permanent — cannot be undone.</p>
              </div>
              <button onClick={() => setShowDeleteConfirm(true)}
                className="ml-4 px-4 py-2 rounded-xl text-sm font-semibold text-red-400 border border-red-100 bg-red-50 hover:bg-red-100 transition-colors">
                Delete
              </button>
            </div>
          </div>

          {!isAdminUser && (
            <div className="bg-white rounded-2xl p-6" style={{ border: "1px solid #E8EAF2" }}>
              <div className="flex items-center gap-2 mb-5">
                <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: "#E6EAFF" }}>
                  <Icon name="drop" size={14} color="#2695EB" />
                </div>
                <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400">Water Savings</h3>
              </div>
              <div className="flex flex-col items-center justify-center py-6">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Your Current Saving</p>
                <div className="flex items-end gap-2">
                  <span className="text-5xl font-bold tracking-tight" style={{ color: "#00377F" }}>{saving}</span>
                  <span className="text-xl font-semibold text-gray-400 mb-1.5">L</span>
                </div>
                <div className="mt-4 w-full bg-gray-100 rounded-full h-2">
                  <div className="h-2 rounded-full transition-all duration-700"
                    style={{ width: `${Math.min((saving / 500) * 100, 100)}%`, background: "linear-gradient(90deg,#2695EB,#00377F)" }} />
                </div>
              </div>
            </div>
          )}

        </div>
      </main>

      {/*  EDIT MODAL  */}
      <Modal open={showEdit} onClose={() => setShowEdit(false)}
        gradientTitle="Edit Profile" gradientSub="Update your personal details"
        iconName="edit">
        <div className="grid grid-cols-2 gap-3 mb-3">
          {[["fname","First Name"],["lname","Last Name"]].map(([key, label]) => (
            <div key={key}>
              <label className={labelCls}>{label}</label>
              <input value={draft[key] || ""} placeholder={label}
                onChange={e => setDraft(p => ({ ...p, [key]: e.target.value }))}
                className={inputCls} />
            </div>
          ))}
        </div>
        {[["email","Email","email"],["age","Age","number"],["location","Location","text"]].map(([key, label, type]) => (
          <div key={key} className="mb-3">
            <label className={labelCls}>{label}</label>
            <input type={type} value={draft[key] || ""} placeholder={label}
              onChange={e => setDraft(p => ({ ...p, [key]: e.target.value }))}
              className={inputCls} />
          </div>
        ))}
        <ModalActions onCancel={() => setShowEdit(false)} onConfirm={handleSave}
          confirmLabel="Save Changes" confirmIcon="check" />
      </Modal>

      {/*  PASSWORD MODAL */}
      <Modal open={showPassword} onClose={() => setShowPassword(false)}
        gradientTitle="Change Password" gradientSub="Keep your account secure"
        iconName="lock">
        <div className="flex flex-col gap-3">
          <div>
            <label className={labelCls}>Current Password</label>
            <PasswordInput placeholder="Enter current password"
              value={passwordData.current}
              onChange={e => setPasswordData(p => ({ ...p, current: e.target.value }))} />
          </div>
          <div>
            <label className={labelCls}>New Password</label>
            <PasswordInput placeholder="Enter new password"
              value={passwordData.newPass}
              onChange={e => setPasswordData(p => ({ ...p, newPass: e.target.value }))} />
          </div>
          <div>
            <label className={labelCls}>Confirm New Password</label>
            <PasswordInput placeholder="Confirm new password"
              value={passwordData.confirm}
              onChange={e => setPasswordData(p => ({ ...p, confirm: e.target.value }))} />
          </div>
        </div>
        <ModalActions onCancel={() => setShowPassword(false)} onConfirm={handlePasswordUpdate}
          confirmLabel={updatingPassword ? "Updating..." : "Update Password"}
          confirmIcon="check"
          confirmDisabled={updatingPassword} />
      </Modal>

      {/*  DELETE CONFIRM MODAL  */}
      <Modal open={showDeleteConfirm} onClose={() => setShowDeleteConfirm(false)}
        gradientTitle="Delete Account" gradientSub="This action is permanent"
        iconName="trash">
        {/* User preview */}
        <div className="flex items-center gap-3 bg-red-50 border border-red-100 rounded-2xl px-4 py-3.5 mb-4">
          <div className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-gray-700 flex-shrink-0"
            style={{ background: avatarBg(form.email) }}>
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-[#1C1C1C]">{form.fname} {form.lname}</p>
            <p className="text-xs text-gray-500 truncate">{form.email}</p>
          </div>
        </div>
        <p className="text-sm text-gray-500 leading-relaxed">
          Are you sure you want to delete your account? All your data will be permanently removed and this cannot be undone.
        </p>
        <ModalActions onCancel={() => setShowDeleteConfirm(false)}
          onConfirm={() => { setShowDeleteConfirm(false); console.log("delete account"); }}
          confirmLabel="Yes, Delete" confirmIcon="trash" danger />
      </Modal>

      {toast && <Toast msg={toast} onDone={() => setToast(null)} />}
    </div>
  );
}
