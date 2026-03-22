const COLORS = {
  due: "#ef4444",
  active: "#2695eb",
  completed: "#cbd5e1",
};

const getStatusColor = (reminder) => {
  if (reminder?.done) return COLORS.completed;
  if (reminder?.due) return COLORS.due;
  return COLORS.active;
};

const getBorderColor = (reminder) => {
  if (reminder?.done) return "#e2e8f0";
  if (reminder?.due) return "#fecaca";
  return "#bfdbfe";
};

export default function ReminderCard({ reminder, onEdit, onDelete }) {
  return (
    <div
      className="bg-white rounded-2xl border overflow-hidden transition-all duration-200 hover:shadow-md hover:scale-[1.02]"
      style={{
        borderColor: getBorderColor(reminder),
        opacity: reminder.done ? 0.65 : 1,
        boxShadow: reminder.due ? "0 2px 12px rgba(239,68,68,0.08)" : undefined,
      }}
    >
      <div className="h-1 transition-all duration-300" style={{ background: getStatusColor(reminder) }} />

      <div className="p-4">
        {/* Title + Time */}
        <div className="flex items-start justify-between gap-2.5 mb-2">
          <div
            className="epilogue text-[13.5px] font-semibold flex-1"
            style={{ color: reminder.done ? "#9ca3af" : "#111827", textDecoration: reminder.done ? "line-through" : "none" }}
          >
            {reminder.title}
          </div>
          <div className="font-body text-[10.5px] text-gray-500 whitespace-nowrap">{reminder.time}</div>
        </div>

        {/* Tags */}
        <div className="flex gap-1.5 flex-wrap mb-2.5">
          {reminder.tags.map((tag) => (
            <span key={tag.label} className="px-2.5 py-0.5 rounded-full font-body text-[10px] font-medium transition-opacity hover:opacity-80" style={{ background: tag.bg, color: tag.color }}>
              {tag.label}
            </span>
          ))}
        </div>

        {/* Description */}
        {reminder.desc && (
          <div className="font-body text-[11px] text-gray-500 leading-relaxed px-2.5 py-2 rounded-lg mb-2.5" style={{ background: "#e6faff", borderLeft: "3px solid #2695eb" }}>
            {reminder.desc}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <button onClick={() => onEdit?.(reminder)} className="px-3 py-[5px] rounded-lg epilogue text-[11px] font-semibold border border-slate-200 bg-slate-50 text-gray-500 hover:bg-[#ede8e4] transition-all">
            Edit
          </button>
          <button onClick={() => onDelete?.(reminder.id)} className="px-3 py-[5px] rounded-lg epilogue text-[11px] font-semibold border border-red-200 bg-red-50 text-red-600 hover:bg-red-100 transition-all">
            Delete
          </button>
          <span className="epilogue text-[10px] font-semibold px-2 py-0.5 rounded-full ml-auto" style={{ background: "#e6faff", color: "#00377f" }}>
            On
          </span>
        </div>
      </div>
    </div>
  );
}