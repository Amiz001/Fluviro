import { useState, useEffect, useMemo, useCallback } from "react";
import { createPortal } from 'react-dom'
import { activityAPI } from "../../../services/api";
import { useAuth } from "../../../hooks/useAuth";
import { Ico } from '../../../components/Icons'

// CONSTANTS
const CATEGORIES = ["cleaning", "kitchen", "outdoor", "personal"];
const REUSABILITY = ["reusable", "partially_reusable", "not_reusable"];
const PER_PAGE = 7;

const CAT_META = {
  cleaning:  { label: "Cleaning",  cls: "bg-blue-100 text-blue-700",   dot: "#2695EB" },
  kitchen:   { label: "Kitchen",   cls: "bg-amber-100 text-amber-700", dot: "#f59e0b" },
  outdoor:   { label: "Outdoor",   cls: "bg-green-100 text-green-700", dot: "#16a34a" },
  personal:  { label: "Personal",  cls: "bg-violet-100 text-violet-700",dot: "#7c3aed" },
};

const REUSE_META = {
  reusable:            { label: "Reusable",           cls: "bg-green-100 text-green-700"  },
  partially_reusable:  { label: "Partially Reusable", cls: "bg-amber-100 text-amber-600"  },
  not_reusable:        { label: "Not Reusable",        cls: "bg-red-100 text-red-600"      },
};

const fmtDate = d => new Date(d).toLocaleDateString("en-US", { day: "2-digit", month: "short", year: "numeric" });

// STYLES
const PageStyle = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
    .adm * { font-family: 'Plus Jakarta Sans', sans-serif; box-sizing: border-box; }
    @keyframes fadeUp  { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
    @keyframes fadeIn  { from{opacity:0} to{opacity:1} }
    @keyframes spin    { to{transform:rotate(360deg)} }
    @keyframes shimmer { 0%{background-position:-600px 0} 100%{background-position:600px 0} }
    .a-up  { animation: fadeUp 0.32s ease both; }
    .a-in  { animation: fadeIn 0.2s  ease both; }
    .shimmer { background:linear-gradient(90deg,#E6EAFF 25%,#c7d2fe 50%,#E6EAFF 75%);background-size:1200px 100%;animation:shimmer 1.4s infinite; }
    .spin    { animation: spin 0.72s linear infinite; }
    .cl      { transition: transform .2s, box-shadow .2s; }
    .cl:hover{ transform: translateY(-2px); box-shadow: 0 8px 24px rgba(38,149,235,.12); }
    .rhl:hover { background: #f0f4ff; }
    .chip  { transition: background .14s, color .14s, border-color .14s; }
    .chip:hover:not(.ca) { background:#E6EAFF; border-color:#2695EB; color:#2695EB; }
    .ca    { background:#00377F!important; color:#fff!important; border-color:#00377F!important; }
    .inf   { transition: border-color .15s, box-shadow .15s; }
    .inf:focus { border-color:#2695EB; box-shadow:0 0 0 3px rgba(38,149,235,.11); outline:none; }
    .mo    { animation: fadeIn  0.18s ease; }
    .mb    { animation: fadeUp  0.22s ease; }
    .btn-p { transition: background .15s; }
    .btn-p:hover { background: #2695EB; }
    .pbn:hover:not(:disabled) { background:#E6EAFF; color:#2695EB; }
    .pbn:disabled { opacity:.38; cursor:not-allowed; }
    select.inf { appearance: none; }
    .row-enter { animation: fadeUp 0.25s ease both; }
    .sthin::-webkit-scrollbar{width:4px;}
    .sthin::-webkit-scrollbar-thumb{background:#c7d2fe;border-radius:99px;}
    .method-row:hover { background: #f8faff; }
    .action-btn { transition: background .13s, color .13s; }
  `}</style>
);

// SKELETON ROW
const SkelRow = () => (
  <tr>
    {[40, 80, 60, 55, 60, 70, 60].map((w, i) => (
      <td key={i} className="py-3.5 px-4">
        <div className="h-4 rounded-lg shimmer" style={{ width: `${w}%` }} />
      </td>
    ))}
  </tr>
);

// PAGINATION
function Pagination({ page, total, perPage, onChange }) {
  const tp = Math.ceil(total / perPage);
  if (tp <= 1) return null;

  const pages = (() => {
    if (tp <= 5) return Array.from({ length: tp }, (_, i) => i + 1);
    if (page <= 3) return [1, 2, 3, 4, 5];
    if (page >= tp - 2) return [tp - 4, tp - 3, tp - 2, tp - 1, tp];
    return [page - 2, page - 1, page, page + 1, page + 2];
  })();

  return (
    <div className="flex items-center justify-between px-5 py-4 border-t border-[#E6EAFF]">
      <p className="text-xs text-gray-400">
        Showing <span className="font-bold text-[#1C1C1C]">{Math.min((page - 1) * perPage + 1, total)}–{Math.min(page * perPage, total)}</span> of <span className="font-bold text-[#1C1C1C]">{total}</span> activities
      </p>
      <div className="flex items-center gap-1.5">
        <button onClick={() => onChange(page - 1)} disabled={page === 1}
          className="pbn w-8 h-8 rounded-xl border border-[#E6EAFF] flex items-center justify-center text-gray-400 transition-colors">
          <Ico n="chevLeft" size={13} />
        </button>
        {pages.map(p => (
          <button key={p} onClick={() => onChange(p)}
            className={`pbn w-8 h-8 rounded-xl border text-xs font-bold transition-colors ${p === page ? "bg-[#00377F] border-[#00377F] text-white" : "border-[#E6EAFF] text-gray-500"}`}>
            {p}
          </button>
        ))}
        <button onClick={() => onChange(page + 1)} disabled={page === Math.ceil(total / perPage)}
          className="pbn w-8 h-8 rounded-xl border border-[#E6EAFF] flex items-center justify-center text-gray-400 transition-colors">
          <Ico n="chevRight" size={13} />
        </button>
      </div>
    </div>
  );
}

// DETAIL MODAL
function DetailModal({ activity, onClose }) {
  const cat   = CAT_META[activity.category]   || CAT_META.cleaning;
  const reuse = REUSE_META[activity.reusability_status] || REUSE_META.not_reusable;

  return (
    <div className="fixed inset-0 bg-black/55 flex items-center justify-center z-[200] p-4 mo">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mb overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#E6EAFF]"
          style={{ background: "linear-gradient(135deg,#00377F 0%,#1055a8 100%)" }}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
              <Ico n="grid" size={18} cls="text-white" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">{activity.name}</h2>
              <span className="text-xs text-blue-200 font-medium">{cat.label} Activity</span>
            </div>
          </div>
          <button onClick={onClose}
            className="w-8 h-8 rounded-xl bg-white/15 flex items-center justify-center text-blue-100 hover:bg-white/25 transition-colors">
            <Ico n="xmark" size={14} />
          </button>
        </div>

        <div className="px-6 py-5 space-y-5">

          {/* Badges row */}
          <div className="flex flex-wrap gap-2">
            <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${cat.cls}`}>{cat.label}</span>
            <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${reuse.cls}`}>{reuse.label}</span>
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#E6EAFF] text-[#2695EB]">
              Added {fmtDate(activity.createdAt)}
            </span>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-[#E6EAFF]/60 rounded-xl p-3">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Pollution Score</p>
              <div className="flex items-end gap-1.5">
                <p className="text-2xl font-bold text-[#00377F]">{activity.pollution_base_score}</p>
                <p className="text-xs text-gray-400 mb-0.5">/10</p>
              </div>
              <div className="mt-1.5 h-1.5 bg-white rounded-full overflow-hidden">
                <div className="h-full rounded-full bg-[#2695EB]"
                  style={{ width: `${activity.pollution_base_score * 10}%` }} />
              </div>
            </div>
            <div className="bg-[#E6EAFF]/60 rounded-xl p-3">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Methods Count</p>
              <p className="text-2xl font-bold text-[#00377F]">{activity.methods.length}</p>
              <p className="text-xs text-gray-400 mt-0.5">Available options</p>
            </div>
          </div>

          {/* Methods list */}
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2.5">Methods & Water Usage</p>
            <div className="border border-[#E6EAFF] rounded-xl overflow-hidden">
              {activity.methods.map((m, i) => (
                <div key={i} className={`flex items-center justify-between px-4 py-3 method-row transition-colors ${i < activity.methods.length - 1 ? "border-b border-[#E6EAFF]" : ""}`}>
                  <div className="flex items-center gap-2.5">
                    <div className="px-2 py-1 rounded-lg bg-[#E6EAFF] flex items-center justify-center">
                      <span className="text-[10px] font-bold text-[#2695EB]">{m.method_code}</span>
                    </div>
                    <span className="text-sm font-medium text-[#1C1C1C]">{m.label}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Ico n="droplet" size={12} cls="text-[#2695EB]" />
                    <span className="text-sm font-bold text-[#00377F]">{m.water_quantity} L</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 pb-5">
          <button onClick={onClose}
            className="w-full py-2.5 rounded-xl border border-[#E6EAFF] text-sm font-semibold text-gray-500 hover:bg-[#E6EAFF] transition-colors">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

// DELETE CONFIRM MODAL
function DeleteModal({ activity, onConfirm, onCancel, loading }) {
  return (
    <div className="fixed inset-0 bg-black/55 flex items-center justify-center z-[200] mo">
      <div className="bg-white rounded-2xl p-8 w-80 shadow-2xl text-center mb">
        <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4 text-red-500">
          <Ico n="trash" size={22} />
        </div>
        <h3 className="text-base font-bold text-[#1C1C1C] mb-1">Delete Activity?</h3>
        <p className="text-sm text-gray-500 mb-1">
          <span className="font-semibold text-[#1C1C1C]">"{activity.name}"</span>
        </p>
        <p className="text-xs text-gray-400 mb-6">
          This will permanently remove the activity and its {activity.methods.length} method{activity.methods.length !== 1 ? "s" : ""} from the system. This action cannot be undone.
        </p>
        <div className="flex gap-3">
          <button onClick={onCancel} disabled={loading}
            className="flex-1 py-3 rounded-xl border border-[#E6EAFF] text-sm font-semibold text-gray-500 hover:bg-[#E6EAFF] transition-colors disabled:opacity-50">
            Cancel
          </button>
          <button onClick={onConfirm} disabled={loading}
            className="flex-1 py-3 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-bold transition-colors disabled:opacity-60 flex items-center justify-center gap-2">
            {loading && <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent spin" />}
            {loading ? "Deleting…" : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ADD / EDIT MODAL
function ActivityFormModal({ mode, existing, onClose, onSave }) {
  const isEdit = mode === "edit";

  const blank = { name: "", category: "", pollution_base_score: "", reusability_status: "", methods: [] };

  const [form, setForm]     = useState(() => isEdit && existing ? {
    name:                existing.name || "",
    category:            existing.category || "",
    pollution_base_score:String(existing.pollution_base_score ?? ""),
    reusability_status:  existing.reusability_status || "",
    methods:             existing.methods?.map(m => ({ ...m })) || [],
  } : blank);

  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const set = (k, v) => { setForm(p => ({ ...p, [k]: v })); if (errors[k]) setErrors(p => ({ ...p, [k]: "" })); };

  /* ── Method helpers ── */
  const addMethod = () =>
    setForm(p => ({ ...p, methods: [...p.methods, { method_code: `M${p.methods.length + 1}`, label: "", water_quantity: "" }] }));

  const removeMethod = i =>
    setForm(p => ({ ...p, methods: p.methods.filter((_, idx) => idx !== i) }));

  const updateMethod = (i, key, val) =>
    setForm(p => ({ ...p, methods: p.methods.map((m, idx) => idx === i ? { ...m, [key]: val } : m) }));

  /* ── Validation ── */
  const validate = () => {
    const e = {};
    if (!form.name.trim())          e.name = "Activity name is required.";
    if (!form.category)             e.category = "Please select a category.";
    if (!form.reusability_status)   e.reusability_status = "Please select reusability.";
    if (form.pollution_base_score === "" || isNaN(form.pollution_base_score) || Number(form.pollution_base_score) < 0 || Number(form.pollution_base_score) > 10)
      e.pollution_base_score = "Enter a score between 0 and 10.";
    if (form.methods.length === 0)
      e.methods = "At least one method is required.";
    else {
      const hasInvalid = form.methods.some(m => !m.label.trim() || m.water_quantity === "" || isNaN(m.water_quantity) || Number(m.water_quantity) < 0);
      if (hasInvalid) e.methods = "All methods need a label and valid water quantity.";
      const codes = form.methods.map(m => m.method_code);
      if (new Set(codes).size !== codes.length) e.methods = "Method codes must be unique.";
    }
    setErrors(e);
    return !Object.keys(e).length;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      const payload = {
        name:                form.name.trim(),
        category:            form.category,
        pollution_base_score:Number(form.pollution_base_score),
        reusability_status:  form.reusability_status,
        methods:             form.methods.map(m => ({ ...m, water_quantity: Number(m.water_quantity) })),
      };
      await onSave(payload, isEdit ? existing._id : null);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/55 flex items-center justify-center z-[200] p-4 mo">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl max-h-[92vh] flex flex-col mb">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#E6EAFF]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#00377F] flex items-center justify-center">
              <Ico n={isEdit ? "edit" : "plus"} size={17} cls="text-white" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#1C1C1C]">{isEdit ? "Edit Activity" : "Add New Activity"}</h2>
              <p className="text-xs text-gray-400">Fill in the details below</p>
            </div>
          </div>
          <button onClick={onClose}
            className="w-8 h-8 rounded-xl bg-[#E6EAFF] flex items-center justify-center text-gray-400 hover:bg-gray-200 transition-colors">
            <Ico n="xmark" size={14} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5 sthin">
          {/* Name */}
          <div>
            <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">
              Activity Name <span className="text-red-400">*</span>
            </label>
            <input value={form.name} onChange={e => set("name", e.target.value)}
              placeholder="e.g. Washing Clothes"
              className={`inf w-full h-11 px-4 rounded-xl border text-sm font-medium text-[#1C1C1C] ${errors.name ? "border-red-300 bg-red-50" : "border-[#E6EAFF]"}`} />
            {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
          </div>

          {/* Categor + Reusability */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">
                Category <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <select value={form.category} onChange={e => set("category", e.target.value)}
                  className={`inf w-full h-11 pl-3 pr-9 rounded-xl border text-sm font-medium text-[#1C1C1C] bg-white ${errors.category ? "border-red-300 bg-red-50" : "border-[#E6EAFF]"}`}>
                  <option value="">— Select —</option>
                  {CATEGORIES.map(c => <option key={c} value={c}>{CAT_META[c].label}</option>)}
                </select>
                <Ico n="chevDown" size={13} cls="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>
              {errors.category && <p className="text-xs text-red-500 mt-1">{errors.category}</p>}
            </div>

            <div>
              <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">
                Reusability <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <select value={form.reusability_status} onChange={e => set("reusability_status", e.target.value)}
                  className={`inf w-full h-11 pl-3 pr-9 rounded-xl border text-sm font-medium text-[#1C1C1C] bg-white ${errors.reusability_status ? "border-red-300 bg-red-50" : "border-[#E6EAFF]"}`}>
                  <option value="">— Select —</option>
                  {REUSABILITY.map(r => <option key={r} value={r}>{REUSE_META[r].label}</option>)}
                </select>
                <Ico n="chevDown" size={13} cls="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>
              {errors.reusability_status && <p className="text-xs text-red-500 mt-1">{errors.reusability_status}</p>}
            </div>
          </div>

          {/* Pollution score */}
          <div>
            <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">
              Pollution Base Score (0–10) <span className="text-red-400">*</span>
            </label>
            <div className="flex items-center gap-3">
              <input type="number" min="0" max="10" step="0.1"
                value={form.pollution_base_score}
                onChange={e => set("pollution_base_score", e.target.value)}
                placeholder="e.g. 5"
                className={`inf w-32 h-11 px-4 rounded-xl border text-sm font-medium text-[#1C1C1C] ${errors.pollution_base_score ? "border-red-300 bg-red-50" : "border-[#E6EAFF]"}`} />
              {form.pollution_base_score !== "" && !isNaN(form.pollution_base_score) && (
                <div className="flex-1 h-2 bg-[#E6EAFF] rounded-full overflow-hidden">
                  <div className="h-full rounded-full bg-[#2695EB] transition-all"
                    style={{ width: `${Math.min(Number(form.pollution_base_score) * 10, 100)}%` }} />
                </div>
              )}
            </div>
            {errors.pollution_base_score && <p className="text-xs text-red-500 mt-1">{errors.pollution_base_score}</p>}
          </div>

          {/* Methods */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">
                Methods <span className="text-red-400">*</span>
              </label>
              <button onClick={addMethod}
                className="flex items-center gap-1 text-xs font-bold text-[#2695EB] bg-[#E6EAFF] px-2.5 py-1.5 rounded-lg hover:bg-[#2695EB] hover:text-white transition-colors">
                <Ico n="plus" size={12} /> Add Method
              </button>
            </div>

            {errors.methods && <p className="text-xs text-red-500 mb-2">{errors.methods}</p>}

            {form.methods.length === 0 ? (
              <div className="border-2 border-dashed border-[#E6EAFF] rounded-xl py-6 text-center">
                <p className="text-xs text-gray-400 font-medium">No methods yet. Click "Add Method" to start.</p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {form.methods.map((m, i) => (
                  <div key={i} className="grid grid-cols-[80px_1fr_100px_36px] gap-2 items-start">
                    {/* Method Code */}
                    <div>
                      {i === 0 && <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Code</p>}
                      <input value={m.method_code} onChange={e => updateMethod(i, "method_code", e.target.value)}
                        placeholder="M1"
                        className="inf w-full h-9 px-3 rounded-xl border border-[#E6EAFF] text-xs font-bold text-[#1C1C1C] text-center" />
                    </div>
                    {/* Label */}
                    <div>
                      {i === 0 && <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Label</p>}
                      <input value={m.label} onChange={e => updateMethod(i, "label", e.target.value)}
                        placeholder="e.g. Front Loader"
                        className="inf w-full h-9 px-3 rounded-xl border border-[#E6EAFF] text-xs font-medium text-[#1C1C1C]" />
                    </div>
                    {/* Water quantity */}
                    <div>
                      {i === 0 && <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Water (L)</p>}
                      <input type="number" min="0" value={m.water_quantity}
                        onChange={e => updateMethod(i, "water_quantity", e.target.value)}
                        placeholder="50"
                        className="inf w-full h-9 px-3 rounded-xl border border-[#E6EAFF] text-xs font-bold text-[#1C1C1C]" />
                    </div>

                    <div>
                      {i === 0 && <div className="mb-1 h-[18px]" />}
                      <button onClick={() => removeMethod(i)}
                        className="w-9 h-9 rounded-xl bg-red-50 flex items-center justify-center text-red-400 hover:bg-red-500 hover:text-white transition-colors">
                        <Ico n="xmark" size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        <div className="px-6 py-4 border-t border-[#E6EAFF] flex gap-3">
          <button onClick={onClose} disabled={saving}
            className="flex-1 py-3 rounded-xl border border-[#E6EAFF] text-sm font-semibold text-gray-500 hover:bg-[#E6EAFF] transition-colors disabled:opacity-50">
            Cancel
          </button>
          <button onClick={handleSubmit} disabled={saving}
            className="flex-1 py-3 rounded-xl bg-[#00377F] btn-p text-white text-sm font-bold disabled:opacity-60 flex items-center justify-center gap-2">
            {saving && <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent spin" />}
            {saving ? (isEdit ? "Updating…" : "Saving…") : (isEdit ? "Update Activity" : "Add Activity")}
          </button>
        </div>
      </div>
    </div>
  );
}

// MAIN PAGE
export default function ActivitiesPage() {
  const { user } = useAuth();
  const [activities, setActivities] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [search, setSearch]         = useState("");
  const [catFilter, setCatFilter]   = useState("");
  const [page, setPage]             = useState(1);
  const [modal, setModal]           = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchActivities = useCallback(async () => {
    setLoading(true);
    try {
      const response = await activityAPI.getActivities();
      if (response.data.message === "No activities found") {
        setActivities([]);
      } else {
        setActivities(response.data);
      }
    } catch (err) {
      console.error("Error fetching activities:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchActivities(); }, [fetchActivities]);

  /* ── Filter + search ── */
  const filtered = useMemo(() => {
    let list = [...activities];
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(a => a.name.toLowerCase().includes(q) || a.category.toLowerCase().includes(q));
    }
    if (catFilter) list = list.filter(a => a.category === catFilter);
    return list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [activities, search, catFilter]);

  const paginated = useMemo(() => filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE), [filtered, page]);
  const reset = () => setPage(1);

  /* ── Create/ Update activity ── */
  const handleSave = async (payload, editId) => {
    try {
      if (editId) {
        const res = await activityAPI.updateActivity(editId, payload);
        setActivities(prev => prev.map(a => a._id === editId ? res.data.data : a));
      } else {
        const res = await activityAPI.createActivity(payload);
        setActivities(prev => [res.data.data, ...prev]);
      }
    } catch (err) {
      console.error("Error saving activity:", err);
    }
    setModal(null);
  };

  /* ── Delete Activity ── */
  const handleDelete = async (activity) => {
    setActionLoading(true);
    try {
      await activityAPI.deleteActivity(activity._id);
      setActivities(prev => prev.filter(a => a._id !== activity._id));
    } catch (err) {
      console.error("Error deleting activity:", err);
      setActivities(prev => prev.filter(a => a._id !== activity._id)); // optimistic
    } finally {
      setActionLoading(false);
      setModal(null);
    }
  };

  const hasFilters = search || catFilter;

  return (
    <div className="adm p-7">
      <PageStyle />

      {/* ── Page Header ── */}
      <div className="flex items-start justify-between gap-4 mb-6 a-up">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h1 className="text-[22px] font-bold text-[#1C1C1C] tracking-tight">
                Activity Catalogue
              </h1>
              <p className="text-sm text-gray-400 mt-0.5">Manage system activities, methods and water usage definitions</p>
            </div>    
         </div> 
        <button onClick={() => setModal({ type: "add" })}
          className="btn-p flex items-center gap-2 text-sm font-bold text-white bg-[#00377F] px-5 py-2.5 rounded-xl flex-shrink-0">
          <Ico n="plus" size={15} cls="text-white" /> Add Activity
        </button>
      </div>

      {/* ── Search + Category filters ── */}
      <div className="bg-white rounded-2xl border border-[#E6EAFF] p-4 mb-5 a-up flex flex-wrap items-center gap-3"
        style={{ animationDelay: "0.06s" }}>
        {/* Search */}
        <div className="flex items-center gap-2 border border-[#E6EAFF] rounded-xl px-3.5 h-9 w-64 focus-within:border-[#2695EB] focus-within:shadow-[0_0_0_3px_rgba(38,149,235,.10)] transition-all bg-[#E6EAFF]/40">
          <Ico n="search" size={14} cls="text-gray-400" />
          <input value={search} onChange={e => { setSearch(e.target.value); reset(); }}
            placeholder="Search activities…"
            className="bg-transparent outline-none text-sm text-[#1C1C1C] placeholder-gray-400 w-full" />
          {search && (
            <button onClick={() => { setSearch(""); reset(); }} className="text-gray-300 hover:text-gray-500 transition-colors">
              <Ico n="xmark" size={12} />
            </button>
          )}
        </div>

        <div className="w-px h-5 bg-[#E6EAFF]" />

        {/* Category chips */}
        <div className="flex gap-1.5 flex-wrap">
          <button onClick={() => { setCatFilter(""); reset(); }}
            className={`chip text-xs font-semibold px-3 py-1.5 rounded-lg border ${!catFilter ? "ca" : "border-[#E6EAFF] text-gray-500 bg-white"}`}>
            All
          </button>
          {CATEGORIES.map(c => (
            <button key={c} onClick={() => { setCatFilter(c); reset(); }}
              className={`chip text-xs font-semibold px-3 py-1.5 rounded-lg border ${catFilter === c ? "ca" : "border-[#E6EAFF] text-gray-500 bg-white"}`}>
              {CAT_META[c].label}
            </button>
          ))}
        </div>

        {hasFilters && (
          <button onClick={() => { setSearch(""); setCatFilter(""); reset(); }}
            className="ml-auto flex items-center gap-1 text-xs font-semibold text-red-400 hover:text-red-600 transition-colors">
            <Ico n="xmark" size={12} /> Clear
          </button>
        )}

        <span className="ml-auto text-xs font-semibold text-gray-400">
          {loading ? "Loading…" : `${filtered.length} activit${filtered.length !== 1 ? "ies" : "y"}`}
        </span>
      </div>

      {/* ── Table ── */}
      <div className="bg-white rounded-2xl border border-[#E6EAFF] overflow-hidden a-up" style={{ animationDelay: "0.1s" }}>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b-2 border-[#E6EAFF]">
                {["#", "Name", "Category", "Methods", "Pollution Score", "Reusability", "Added", "Actions"].map(h => (
                  <th key={h} className="text-left py-3 px-4 text-[11px] font-bold text-gray-400 uppercase tracking-wider whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: PER_PAGE }).map((_, i) => <SkelRow key={i} />)
              ) : paginated.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-20 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-14 h-14 rounded-2xl bg-[#E6EAFF] flex items-center justify-center text-2xl">💧</div>
                      <p className="text-sm font-semibold text-gray-400">No activities found</p>
                      <button onClick={() => setModal({ type: "add" })}
                        className="btn-p flex items-center gap-1.5 text-xs font-bold text-white bg-[#00377F] px-4 py-2 rounded-xl mt-1">
                        <Ico n="plus" size={13} cls="text-white" /> Add First Activity
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                paginated.map((a, i) => {
                  const cat   = CAT_META[a.category]            || CAT_META.cleaning;
                  const reuse = REUSE_META[a.reusability_status] || REUSE_META.not_reusable;
                  const globalIdx = (page - 1) * PER_PAGE + i + 1;

                  return (
                    <tr key={a._id} className="border-b border-[#E6EAFF] rhl transition-colors row-enter"
                      style={{ animationDelay: `${i * 0.04}s` }}>

                      <td className="py-3.5 px-4">
                        <span className="text-xs font-bold text-gray-300">{String(globalIdx).padStart(2, "0")}</span>
                      </td>

                      {/* Name */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
                            style={{ background: `${cat.dot}18` }}>
                            <div className="w-3 h-3 rounded-full" style={{ background: cat.dot }} />
                          </div>
                          <span className="text-sm font-bold text-[#1C1C1C] whitespace-nowrap">{a.name}</span>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="py-3.5 px-4">
                        <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${cat.cls}`}>{cat.label}</span>
                      </td>

                      {/* Methods count */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm font-bold text-[#1C1C1C]">{a.methods.length}</span>
                          <span className="text-xs text-gray-400">method{a.methods.length !== 1 ? "s" : ""}</span>
                        </div>
                      </td>

                      {/* Pollution score */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-1.5 bg-[#E6EAFF] rounded-full overflow-hidden">
                            <div className="h-full rounded-full bg-[#2695EB]"
                              style={{ width: `${a.pollution_base_score * 10}%` }} />
                          </div>
                          <span className="text-xs font-bold text-[#1C1C1C]">{a.pollution_base_score}/10</span>
                        </div>
                      </td>

                      {/* Reusability */}
                      <td className="py-3.5 px-4">
                        <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${reuse.cls}`}>{reuse.label}</span>
                      </td>

                      {/* Date */}
                      <td className="py-3.5 px-4">
                        <span className="text-xs text-gray-400 whitespace-nowrap">{fmtDate(a.createdAt)}</span>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5">
                          <button onClick={() => setModal({ type: "view", activity: a })} title="View details"
                            className="action-btn w-8 h-8 rounded-lg bg-[#E6EAFF] flex items-center justify-center text-[#2695EB] hover:bg-[#2695EB] hover:text-white">
                            <Ico n="eye" size={13} />
                          </button>
                          <button onClick={() => setModal({ type: "edit", activity: a })} title="Edit"
                            className="action-btn w-8 h-8 rounded-lg bg-[#E6EAFF] flex items-center justify-center text-[#00377F] hover:bg-[#00377F] hover:text-white">
                            <Ico n="edit" size={13} />
                          </button>
                          <button onClick={() => setModal({ type: "delete", activity: a })} title="Delete"
                            className="action-btn w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center text-red-400 hover:bg-red-500 hover:text-white">
                            <Ico n="trash" size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {!loading && filtered.length > PER_PAGE && (
          <Pagination page={page} total={filtered.length} perPage={PER_PAGE} onChange={setPage} />
        )}
      </div>

      {/* ── Modals ── */}
      {modal?.type === "view" && createPortal(
        <DetailModal activity={modal.activity} onClose={() => setModal(null)} />,
        document.body
      )}
      {modal?.type === "add" && createPortal(
        <ActivityFormModal mode="add" onClose={() => setModal(null)} onSave={handleSave} />,
        document.body
      )}
      {modal?.type === "edit" && createPortal(
        <ActivityFormModal mode="edit" existing={modal.activity} onClose={() => setModal(null)} onSave={handleSave} />,
        document.body
      )}
      {modal?.type === "delete" && createPortal(
        <DeleteModal activity={modal.activity} loading={actionLoading}
          onConfirm={() => handleDelete(modal.activity)} onCancel={() => setModal(null)} />,
          document.body
      )}
    </div>
  );
}