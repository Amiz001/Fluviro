import { useEffect, useState } from "react";

// ── Icons ──────────────────────────────────────────────
const BellIcon = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
  </svg>
);
const CloseIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2.5" strokeLinecap="round">
    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);
const CalendarIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
    <line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
  </svg>
);
const GridCalIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
    <line x1="8" y1="14" x2="8" y2="14" strokeWidth="3" strokeLinecap="round" />
    <line x1="12" y1="14" x2="12" y2="14" strokeWidth="3" strokeLinecap="round" />
    <line x1="16" y1="14" x2="16" y2="14" strokeWidth="3" strokeLinecap="round" />
  </svg>
);
const ClockIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round">
    <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
  </svg>
);
const EmailIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
    <polyline points="22,6 12,13 2,6" />
  </svg>
);
const NotificationIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
  </svg>
);
const CheckIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);
const InfoIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round">
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
  </svg>
);
const SaveIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const Checkbox = ({ checked, onChange }) => (
  <button
    onClick={(e) => { e.stopPropagation(); onChange(); }}
    style={{
      width: 22, height: 22, borderRadius: 5,
      border: checked ? "none" : "2px solid #d1d5db",
      backgroundColor: checked ? "#3b82f6" : "white",
      display: "flex", alignItems: "center", justifyContent: "center",
      cursor: "pointer", flexShrink: 0, transition: "all 0.15s ease",
    }}
  >
    {checked && <CheckIcon />}
  </button>
);

export default function ReminderAdd({ onClose, onSave, reminder }) {
  const isEditing = !!reminder;
  const [title,              setTitle]              = useState(reminder?.title || "");
  const [date,               setDate]               = useState(reminder?.date || "");
  const [time,               setTime]               = useState(reminder?.time || "");
  const [notes,              setNotes]              = useState(reminder?.desc || "");
  const [notifyEmail,        setNotifyEmail]        = useState(!!reminder?.notifyEmail);
  const [notifyNotification, setNotifyNotification] = useState(!!reminder?.notifyNotification);
  const [titleFocused,       setTitleFocused]       = useState(false);

  const notifyLabel =
    [notifyEmail && "Email", notifyNotification && "Notification"]
      .filter(Boolean).join(" + ") || "None";

  const displayTime = (() => {
    const [hh = "00", mm = "00"] = (time || "00:00").split(":");
    const hour = Number(hh);
    if (Number.isNaN(hour)) return `${time} AM`;
    const period = hour >= 12 ? "PM" : "AM";
    return `${hour % 12 || 12}:${mm} ${period}`;
  })();

  const handleSave = async () => {
    if (!title.trim() || !date || !time) return;
    const payload = { title: title.trim(), date, time, notes, notifyEmail, notifyNotification };
    const result = await onSave?.(payload);
    if (result !== false) onClose?.();
  };

  useEffect(() => {
    const prevOverflow     = document.body.style.overflow;
    const prevPaddingRight = document.body.style.paddingRight;
    const sw = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    if (sw > 0) document.body.style.paddingRight = `${sw}px`;
    const onKey = (e) => { if (e.key === "Escape") onClose?.(); };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow     = prevOverflow;
      document.body.style.paddingRight = prevPaddingRight;
    };
  }, [onClose]);

  const s = {
    overlay: {
      position: "fixed", inset: 0, background: "rgba(15,23,42,0.45)",
      display: "flex", alignItems: "center", justifyContent: "center",
      padding: "32px 16px", fontFamily: "'DM Sans','Segoe UI',sans-serif",
      zIndex: 1000, overflowY: "auto",
    },
    modal: {
      background: "white", borderRadius: 20, width: "100%", maxWidth: 780,
      maxHeight: "calc(100vh - 48px)", boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
      overflow: "hidden", display: "flex", flexDirection: "column",
    },
    header: {
      padding: "28px 32px 24px", borderBottom: "1px solid #f1f5f9",
      display: "flex", alignItems: "flex-start", justifyContent: "space-between",
    },
    headerLeft: { display: "flex", alignItems: "center", gap: 16 },
    iconBox: {
      width: 56, height: 56, borderRadius: 14, background: "#eff6ff",
      display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
    },
    headerTitle: { margin: 0, fontSize: 22, fontWeight: 700, color: "#0f172a", letterSpacing: "-0.3px" },
    headerSub:   { margin: "3px 0 0", fontSize: 14, color: "#64748b" },
    closeBtn: {
      width: 40, height: 40, borderRadius: 10, border: "none", background: "#f8fafc",
      cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
    },
    body:         { padding: "28px 32px 32px", overflowY: "auto" },
    sectionLabel: {
      fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", color: "#94a3b8",
      textTransform: "uppercase", marginBottom: 18, paddingBottom: 10,
      borderBottom: "1px solid #f1f5f9",
    },
    fieldLabel: {
      fontSize: 14, fontWeight: 600, color: "#1d4ed8", marginBottom: 8,
      display: "flex", alignItems: "center", gap: 4,
    },
    required: { color: "#ef4444", fontSize: 14 },
    optional:  { color: "#94a3b8", fontWeight: 400, fontSize: 13 },
    input: {
      width: "100%", padding: "12px 16px", borderRadius: 10,
      border: "1.5px solid #e2e8f0", fontSize: 15, color: "#0f172a",
      outline: "none", boxSizing: "border-box", fontFamily: "inherit", transition: "border-color 0.15s",
    },
    inputFocused:  { borderColor: "#3b82f6" },
    inputWithIcon: {
      display: "flex", alignItems: "center", border: "1.5px solid #e2e8f0",
      borderRadius: 10, padding: "0 12px", gap: 8, background: "white",
    },
    inputPlain: {
      flex: 1, border: "none", outline: "none", fontSize: 15, color: "#0f172a",
      padding: "12px 0", fontFamily: "inherit", background: "transparent",
    },
    grid2:    { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 },
    textarea: {
      width: "100%", padding: "12px 16px", borderRadius: 10,
      border: "1.5px solid #e2e8f0", fontSize: 14, color: "#0f172a",
      outline: "none", resize: "vertical", minHeight: 90,
      fontFamily: "inherit", lineHeight: 1.6, boxSizing: "border-box",
    },
    notifyGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 },
    notifyCard: (checked) => ({
      display: "flex", alignItems: "center", gap: 14, padding: "14px 16px",
      borderRadius: 12, border: checked ? "2px solid #3b82f6" : "1.5px solid #e2e8f0",
      background: checked ? "#eff6ff" : "white", cursor: "pointer", transition: "all 0.15s ease",
    }),
    notifyIcon: {
      width: 40, height: 40, borderRadius: 10,
      display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
    },
    notifyText:  { flex: 1 },
    notifyTitle: { fontSize: 14, fontWeight: 600, color: "#0f172a", margin: 0 },
    notifySub:   { fontSize: 12, color: "#64748b", margin: "2px 0 0" },
    previewBox: {
      background: "#f8fafc", borderRadius: 12, padding: "16px 20px",
      display: "flex", alignItems: "center", gap: 16,
    },
    previewBar:     { width: 4, height: 48, borderRadius: 99, background: "#3b82f6", flexShrink: 0 },
    previewContent: { flex: 1 },
    previewTitle:   { fontSize: 15, fontWeight: 600, color: "#0f172a", margin: 0 },
    previewMeta:    { display: "flex", gap: 12, marginTop: 5, flexWrap: "wrap" },
    previewTag: (color) => ({ fontSize: 12, fontWeight: 600, color }),
    previewLabel: { fontSize: 13, color: "#94a3b8" },
    footer: {
      display: "flex", alignItems: "center", justifyContent: "space-between",
      paddingTop: 24, marginTop: 4, borderTop: "1px solid #f1f5f9",
    },
    footerNote: { display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: "#94a3b8" },
    cancelBtn: {
      padding: "11px 24px", borderRadius: 10, border: "1.5px solid #e2e8f0",
      background: "white", fontSize: 14, fontWeight: 600, color: "#374151",
      cursor: "pointer", fontFamily: "inherit",
    },
    saveBtn: {
      padding: "11px 28px", borderRadius: 10, border: "none", background: "#1d4ed8",
      fontSize: 14, fontWeight: 700, color: "white", cursor: "pointer",
      display: "flex", alignItems: "center", gap: 8, fontFamily: "inherit",
    },
    btnGroup: { display: "flex", gap: 10 },
    mb20: { marginBottom: 20 },
    mb24: { marginBottom: 24 },
  };

  return (
    <div style={s.overlay} onClick={onClose}>
      <div style={s.modal} onClick={(e) => e.stopPropagation()}>

        {/* Header */}
        <div style={s.header}>
          <div style={s.headerLeft}>
            <div style={s.iconBox}><BellIcon /></div>
            <div>
              <h2 style={s.headerTitle}>{isEditing ? "Edit reminder" : "Add new reminder"}</h2>
              <p style={s.headerSub}>
                {isEditing
                  ? "Update your scheduled reminder"
                  : "Set up a scheduled alert for your water management system"}
              </p>
            </div>
          </div>
          <button style={s.closeBtn} onClick={onClose}><CloseIcon /></button>
        </div>

        {/* Body */}
        <div style={s.body}>

          <div style={{ ...s.sectionLabel, ...s.mb20 }}>Basic Information</div>

          {/* Title */}
          <div style={s.mb20}>
            <div style={s.fieldLabel}>Reminder title <span style={s.required}>*</span></div>
            <div style={{ position: "relative" }}>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onFocus={() => setTitleFocused(true)}
                onBlur={() => setTitleFocused(false)}
                style={{ ...s.input, ...(titleFocused ? s.inputFocused : {}), paddingRight: 44 }}
              />
              <div style={{ position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)" }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
                  stroke={titleFocused ? "#3b82f6" : "#d1d5db"} strokeWidth="2">
                  <rect x="2" y="3" width="20" height="14" rx="2" />
                  <line x1="8" y1="21" x2="16" y2="21" /><line x1="12" y1="17" x2="12" y2="21" />
                </svg>
              </div>
            </div>
          </div>

          {/* Date & Time */}
          <div style={{ ...s.grid2, ...s.mb20 }}>
            <div>
              <div style={s.fieldLabel}>Date <span style={s.required}>*</span></div>
              <div style={s.inputWithIcon}>
                <input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={s.inputPlain} />
                <GridCalIcon /><CalendarIcon />
              </div>
            </div>
            <div>
              <div style={s.fieldLabel}>Time <span style={s.required}>*</span></div>
              <div style={s.inputWithIcon}>
                <input type="time" value={time} onChange={(e) => setTime(e.target.value)} style={s.inputPlain} />
                <ClockIcon /><ClockIcon />
              </div>
            </div>
          </div>

          {/* Notes */}
          <div style={s.mb24}>
            <div style={s.fieldLabel}>Notes <span style={s.optional}>(optional)</span></div>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} style={s.textarea} />
          </div>

          {/* Notify Via */}
          <div style={{ ...s.sectionLabel, ...s.mb20 }}>Notify Via</div>
          <div style={{ ...s.notifyGrid, ...s.mb24 }}>

            <div style={s.notifyCard(notifyEmail)} onClick={() => setNotifyEmail(!notifyEmail)}>
              <div style={{ ...s.notifyIcon, background: "#eff6ff" }}><EmailIcon /></div>
              <div style={s.notifyText}>
                <p style={s.notifyTitle}>Email</p>
                <p style={s.notifySub}>Sent before due time</p>
              </div>
              <Checkbox checked={notifyEmail} onChange={() => setNotifyEmail(!notifyEmail)} />
            </div>

            <div style={s.notifyCard(notifyNotification)} onClick={() => setNotifyNotification(!notifyNotification)}>
              <div style={{ ...s.notifyIcon, background: "#eff6ff" }}><NotificationIcon /></div>
              <div style={s.notifyText}>
                <p style={s.notifyTitle}>Notification</p>
                <p style={s.notifySub}>Standard app notification</p>
              </div>
              <Checkbox checked={notifyNotification} onChange={() => setNotifyNotification(!notifyNotification)} />
            </div>

          </div>

          {/* Preview */}
          <div style={{ ...s.sectionLabel, ...s.mb20 }}>Preview</div>
          <div style={{ ...s.previewBox, ...s.mb24 }}>
            <div style={s.previewBar} />
            <div style={s.previewContent}>
              <p style={s.previewTitle}>{title || "Reminder title"}</p>
              <div style={s.previewMeta}>
                <span style={s.previewTag("#ef4444")}>Due: {date || "Not selected"} {time ? displayTime : ""}</span>
                <span style={s.previewTag("#8b5cf6")}>{notifyLabel}</span>
              </div>
            </div>
            <span style={s.previewLabel}>Live preview</span>
          </div>

          {/* Footer */}
          <div style={s.footer}>
            <div style={s.footerNote}>
              <InfoIcon />
              <span>Fields marked <span style={s.required}>*</span> are required</span>
            </div>
            <div style={s.btnGroup}>
              <button style={s.cancelBtn} onClick={onClose}>Cancel</button>
              <button style={s.saveBtn} onClick={handleSave}>
                <SaveIcon /> {isEditing ? "Update reminder" : "Save reminder"}
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}