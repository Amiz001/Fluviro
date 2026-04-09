import { useEffect, useState } from "react";
import { adminAPI } from "../../services/api";
import { createPortal } from "react-dom";

// ── tiny icon helpers (inline so no extra import needed) ──────────────────────
const Icon = ({ name, size = 16 }) => {
  const icons = {
    user: (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="8" r="4" />
        <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
      </svg>
    ),
    plus: (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      >
        <line x1="12" y1="5" x2="12" y2="19" />
        <line x1="5" y1="12" x2="19" y2="12" />
      </svg>
    ),
    edit: (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
      </svg>
    ),
    trash: (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polyline points="3 6 5 6 21 6" />
        <path d="M19 6l-1 14H6L5 6" />
        <path d="M10 11v6" />
        <path d="M14 11v6" />
        <path d="M9 6V4h6v2" />
      </svg>
    ),
    close: (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      >
        <line x1="18" y1="6" x2="6" y2="18" />
        <line x1="6" y1="6" x2="18" y2="18" />
      </svg>
    ),
    check: (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polyline points="20 6 9 17 4 12" />
      </svg>
    ),
    shield: (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    ),
    search: (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="11" cy="11" r="8" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
      </svg>
    ),
    arrowOut: (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M7 17L17 7M7 7h10v10" />
      </svg>
    ),
    trendUp: (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
        <polyline points="17 6 23 6 23 12" />
      </svg>
    ),
  };
  return icons[name] ?? null;
};

const AVATAR_COLORS = [
  "#fbcfe8",
  "#6ee7b7",
  "#93c5fd",
  "#fcd34d",
  "#c4b5fd",
  "#fdba74",
  "#86efac",
  "#67e8f9",
];

const initials = (fname, lname) =>
  `${(fname?.[0] ?? "").toUpperCase()}${(lname?.[0] ?? "").toUpperCase()}`;

const avatarBg = (email = "") =>
  AVATAR_COLORS[email.charCodeAt(0) % AVATAR_COLORS.length];

const ROLE_STYLE = {
  admin: "bg-[#00377F] text-white",
  user: "bg-[#E6EAFF] text-[#2695EB]",
};

// ── Delete Confirmation Modal ─────────────────────────────────────────────────
function DeleteModal({ open, user, onConfirm, onClose }) {
  if (!open || !user) return null;
  const ROLE_STYLE = {
    admin: "bg-[#00377F] text-white",
    user: "bg-[#E6EAFF] text-[#2695EB]",
  };
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: "rgba(0,0,0,0.38)" }}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 overflow-hidden">
        {/* header */}
        <div
          className="flex items-center gap-3.5 px-6 py-5"
          style={{
            background: "linear-gradient(135deg,#001a40 0%,#00377F 100%)",
          }}
        >
          <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center flex-shrink-0">
            <Icon name="trash" size={18} color="white" />
          </div>
          <div className="flex-1">
            <p className="text-white font-bold text-sm">Delete User</p>
            <p className="text-blue-300 text-xs">
              This action cannot be undone
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors flex-shrink-0"
          >
            <Icon name="close" size={13} />
          </button>
        </div>
        {/* body */}
        <div className="px-6 py-5">
          {/* user preview */}
          <div className="flex items-center gap-3 bg-red-50 border border-red-100 rounded-2xl px-4 py-3.5 mb-5">
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-gray-700 flex-shrink-0"
              style={{ background: avatarBg(user.email) }}
            >
              {initials(user.fname, user.lname)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-[#1C1C1C]">
                {user.fname} {user.lname}
              </p>
              <p className="text-xs text-gray-500 truncate">{user.email}</p>
            </div>
            <span
              className={`text-xs font-semibold px-2.5 py-0.5 rounded-full flex-shrink-0 ${ROLE_STYLE[user.role] ?? "bg-gray-100 text-gray-600"}`}
            >
              {user.role?.charAt(0).toUpperCase() + user.role?.slice(1)}
            </span>
          </div>
          <p className="text-sm text-gray-500 leading-relaxed mb-5">
            Are you sure you want to delete this user? All associated data will
            be permanently removed from the system.
          </p>
          <div className="flex gap-2.5">
            <button
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border-2 border-gray-200 text-sm font-semibold text-gray-500 hover:border-gray-300 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              className="flex-1 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-sm font-semibold text-white flex items-center justify-center gap-2 transition-colors"
            >
              <Icon name="trash" size={13} />
              Delete User
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Modal for Add / Edit ───────────────────────────────────────────────────────
function UserModal({ open, editingId, form, onChange, onSubmit, onClose }) {
  if (!open) return null;
  const fields = [
    { name: "fname", label: "First Name", type: "text", placeholder: "Jane" },
    { name: "lname", label: "Last Name", type: "text", placeholder: "Doe" },
    {
      name: "email",
      label: "Email Address",
      type: "email",
      placeholder: "jane@example.com",
    },
    {
      name: "password",
      label: "Password",
      type: "password",
      placeholder: editingId ? "Leave blank to keep current" : "••••••••",
    },
  ];
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: "rgba(0,0,0,0.35)" }}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden">
        {/* header */}
        <div
          className="flex items-center justify-between px-6 py-5"
          style={{
            background: "linear-gradient(135deg,#001a40 0%,#00377F 100%)",
          }}
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center text-white">
              <Icon name={editingId ? "edit" : "plus"} size={18} />
            </div>
            <div>
              <h3 className="text-white font-bold text-base">
                {editingId ? "Edit User" : "Add New User"}
              </h3>
              <p className="text-blue-300 text-xs">
                {editingId ? "Update user details" : "Create a new account"}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
          >
            <Icon name="close" size={14} />
          </button>
        </div>
        {/* body */}
        <div className="px-6 py-5 flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            {fields.slice(0, 2).map((f) => (
              <div key={f.name} className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  {f.label}
                </label>
                <input
                  name={f.name}
                  type={f.type}
                  placeholder={f.placeholder}
                  value={form[f.name]}
                  onChange={onChange}
                  className="border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-[#1C1C1C] outline-none focus:border-[#2695EB] focus:ring-2 focus:ring-[#2695EB]/10 transition-all"
                />
              </div>
            ))}
          </div>
          {fields.slice(2).map((f) => (
            <div key={f.name} className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                {f.label}
              </label>
              <input
                name={f.name}
                type={f.type}
                placeholder={f.placeholder}
                value={form[f.name]}
                onChange={onChange}
                className="border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-[#1C1C1C] outline-none focus:border-[#2695EB] focus:ring-2 focus:ring-[#2695EB]/10 transition-all"
              />
            </div>
          ))}
          {/* role */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Role
            </label>
            <div className="flex gap-3">
              {["user", "admin"].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() =>
                    onChange({ target: { name: "role", value: r } })
                  }
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl border-2 text-sm font-semibold transition-all ${
                    form.role === r
                      ? "border-[#00377F] bg-[#00377F] text-white"
                      : "border-gray-200 text-gray-500 hover:border-[#2695EB]"
                  }`}
                >
                  <Icon name={r === "admin" ? "shield" : "user"} size={14} />
                  {r.charAt(0).toUpperCase() + r.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>
        {/* footer */}
        <div className="px-6 pb-5 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl border-2 border-gray-200 text-sm font-semibold text-gray-500 hover:border-gray-300 transition-colors onhover:cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={onSubmit}
            className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white flex items-center justify-center gap-2 transition-colors"
            style={{ background: "linear-gradient(135deg,#2695EB,#00377F)" }}
          >
            <Icon name="check" size={14} />
            {editingId ? "Update User" : "Create User"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main component ─────────────────────────────────────────────────────────────
export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState({
    fname: "",
    lname: "",
    email: "",
    password: "",
    role: "user",
  });

  const emptyForm = {
    fname: "",
    lname: "",
    email: "",
    password: "",
    role: "user",
  };

  const fetchUsers = async () => {
    try {
      const res = await adminAPI.getAllUsers();
      setUsers(res.data);
    } catch (err) {
      console.error("Error fetching users:", err);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e?.preventDefault?.();
    try {
      if (editingId) await adminAPI.updateUser(editingId, form);
      else await adminAPI.createUser(form);
      setForm(emptyForm);
      setEditingId(null);
      setModalOpen(false);
      fetchUsers();
    } catch (err) {
      console.error("Submit error:", err);
    }
  };

  const handleEdit = (user) => {
    setForm({
      fname: user.fname,
      lname: user.lname,
      email: user.email,
      password: "",
      role: user.role,
    });
    setEditingId(user._id);
    setModalOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await adminAPI.deleteUser(deleteTarget._id);
      fetchUsers();
    } catch (err) {
      console.error("Delete error:", err);
    } finally {
      setDeleteTarget(null);
    }
  };

  const openAdd = () => {
    setForm(emptyForm);
    setEditingId(null);
    setModalOpen(true);
  };
  const closeModal = () => {
    setModalOpen(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const filtered = users.filter((u) =>
    `${u.fname} ${u.lname} ${u.email}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  // stats
  const totalUsers = users.length;
  const adminCount = users.filter((u) => u.role === "admin").length;
  const userCount = users.filter((u) => u.role === "user").length;
  const suspendedUsers = users.filter(
    (u) => u.status === "suspended" || u.status === "inactive",
  ).length;

  return (
    <div className="flex flex-col gap-5 p-7">
      {/* Page header */}
      <div className="flex items-start justify-between mb-4 px-2">
        <div>
          <h1 className="text-[22px] font-bold text-[#1C1C1C] tracking-tight">
            User Management
          </h1>
          <p className="text-sm text-gray-400 mt-0.5">
            View and manage all users
          </p>
        </div>
      </div>

      {/* ── stat cards — 4 cards matching dashboard pattern ── */}
      <div className="grid grid-cols-4 gap-4">
        {[
          {
            label: "Total Users",
            val: String(totalUsers),
            sub: "Registered accounts",
            filled: true,
          },
          {
            label: "Admin Users",
            val: String(adminCount),
            sub: "Administrator roles",
            filled: false,
          },
          {
            label: "Regular Users",
            val: String(userCount),
            sub: "Standard accounts",
            filled: false,
          },
          {
            label: "Suspended Users",
            val: String(suspendedUsers),
            sub: "Inactive accounts",
            filled: false,
          },
        ].map((c, i) => (
          <div
            key={i}
            className={`rounded-2xl p-6 card-lift ${
              c.filled ? "bg-[#00377F] text-white" : "bg-white text-[#1C1C1C]"
            }`}
          >
            {/* top row: label + arrow button */}
            <div className="flex items-center justify-between mb-4">
              <span
                className={`text-sm font-semibold ${
                  c.filled ? "text-blue-200" : "text-gray-500"
                }`}
              >
                {c.label}
              </span>
              <button
                className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors ${
                  c.filled
                    ? "border-blue-400 text-blue-300 hover:bg-white/10"
                    : "border-gray-200 text-gray-400 hover:border-[#2695EB] hover:text-[#2695EB]"
                }`}
              >
                <Icon name="arrowOut" size={13} />
              </button>
            </div>

            {/* giant number */}
            <p
              className={`text-5xl font-bold tracking-tight mb-3 ${
                c.filled ? "text-white" : "text-[#1C1C1C]"
              }`}
            >
              {c.val}
            </p>

            {/* trend badge + sub-label */}
            <div className="flex items-center gap-1.5">
              <span
                className={`text-xs font-semibold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                  c.filled
                    ? "bg-white/20 text-blue-100"
                    : "bg-[#E6EAFF] text-[#2695EB]"
                }`}
              >
                <Icon name="trendUp" size={10} /> ↑
              </span>
              <span
                className={`text-xs ${
                  c.filled ? "text-blue-200" : "text-gray-400"
                }`}
              >
                {c.sub}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* ── table card ── */}
      <div className="bg-white rounded-2xl p-6">
        {/* header row */}
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="text-base font-bold text-[#1C1C1C]">Team Members</h3>
            <p className="text-xs text-gray-400 mt-0.5">
              {filtered.length} user{filtered.length !== 1 ? "s" : ""} found
            </p>
          </div>
          <div className="flex items-center gap-3">
            {/* search */}
            <div
              className="flex items-center gap-2 border border-gray-200 rounded-xl px-3.5 py-2 text-gray-400 focus-within:border-[#2695EB] transition-colors"
              style={{ minWidth: 220 }}
            >
              <Icon name="search" size={14} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search users…"
                className="text-sm text-[#1C1C1C] outline-none bg-transparent placeholder:text-gray-400 w-full"
              />
            </div>
            {/* add button */}
            <button
              onClick={openAdd}
              className="flex items-center gap-2 text-sm font-semibold text-white px-4 py-2 rounded-xl transition-colors onhover:cursor-pointer"
              style={{ background: "linear-gradient(135deg,#2695EB,#00377F)" }}
            >
              <Icon name="plus" size={14} />
              Add Member
            </button>
          </div>
        </div>

        {/* table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                {["Member", "Email", "Role", "Actions"].map((h) => (
                  <th
                    key={h}
                    className={`pb-3 text-xs font-semibold text-gray-400 uppercase tracking-wide ${h === "Actions" ? "text-right" : "text-left"}`}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="py-12 text-center text-gray-400 text-sm"
                  >
                    No users found
                  </td>
                </tr>
              ) : (
                filtered.map((u) => (
                  <tr
                    key={u._id}
                    className="border-b border-gray-50 hover:bg-[#F8FAFF] transition-colors group"
                  >
                    {/* member */}
                    <td className="py-3.5 pr-4">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-gray-700 flex-shrink-0"
                          style={{ background: avatarBg(u.email) }}
                        >
                          {initials(u.fname, u.lname)}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-[#1C1C1C]">
                            {u.fname} {u.lname}
                          </p>
                        </div>
                      </div>
                    </td>
                    {/* email */}
                    <td className="py-3.5 pr-4">
                      <span className="text-sm text-gray-500">{u.email}</span>
                    </td>
                    {/* role badge */}
                    <td className="py-3.5 pr-4">
                      <span
                        className={`text-xs font-semibold px-3 py-1 rounded-full ${ROLE_STYLE[u.role] ?? "bg-gray-100 text-gray-600"}`}
                      >
                        {u.role?.charAt(0).toUpperCase() + u.role?.slice(1)}
                      </span>
                    </td>
                    {/* actions */}
                    <td className="py-3.5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleEdit(u)}
                          className="w-8 h-8 rounded-xl border border-gray-200 flex items-center justify-center text-gray-400 hover:border-[#2695EB] hover:text-[#2695EB] hover:bg-[#E6EAFF] transition-all"
                        >
                          <Icon name="edit" size={14} />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(u)}
                          className="w-8 h-8 rounded-xl border border-gray-200 flex items-center justify-center text-gray-400 hover:border-red-400 hover:text-red-400 hover:bg-red-50 transition-all"
                        >
                          <Icon name="trash" size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {createPortal(
        <DeleteModal
          open={!!deleteTarget}
          user={deleteTarget}
          onConfirm={handleDelete}
          onClose={() => setDeleteTarget(null)}
        />,
        document.body,
      )}

      {createPortal(
        <UserModal
          open={modalOpen}
          editingId={editingId}
          form={form}
          onChange={handleChange}
          onSubmit={handleSubmit}
          onClose={closeModal}
        />,
        document.body,
      )}
    </div>
  );
}
