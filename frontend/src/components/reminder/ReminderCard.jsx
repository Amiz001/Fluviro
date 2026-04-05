const COLORS = {
  due: "#10b981",
  active: "#00377f",
  completed: "#6b7280",
};

// Pick top accent color based on reminder state.
const getStatusColor = (reminder) => {
  if (reminder?.done) return COLORS.completed;
  if (reminder?.due) return COLORS.due;
  return COLORS.active;
};

// Pick card border color based on reminder state.
const getBorderColor = (reminder) => {
  if (reminder?.done) return "#e5e7eb";
  if (reminder?.due) return "#d1fae5";
  return "#c9d9f2";
};

// Icon Components
const EditIcon = () => (
  <svg className="w-3.5 h-3.5 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
  </svg>
);

const DeleteIcon = () => (
  <svg className="w-3.5 h-3.5 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
  </svg>
);

const DueIcon = () => (
  <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const TimeIcon = () => (
  <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

// Reminder list card with title, tags, notes, and actions.
export default function ReminderCard({ reminder, onEdit, onDelete }) {
  return (
    <div
      className="group bg-white rounded-xl border overflow-hidden transition-all duration-300 hover:shadow-xl hover:scale-[1.02] hover:border-transparent"
      style={{
        borderColor: getBorderColor(reminder),
        opacity: reminder.done ? 0.75 : 1,
        boxShadow: reminder.due 
          ? "0 4px 20px rgba(16,185,129,0.15)" 
          : reminder.done 
          ? "none" 
          : "0 1px 3px rgba(0,0,0,0.05)",
      }}
    >
      {/* Gradient status strip at the top of the card */}
      <div 
        className="h-1.5 transition-all duration-300 group-hover:h-2" 
        style={{ 
          background: `linear-gradient(90deg, ${getStatusColor(reminder)} 0%, ${getStatusColor(reminder)}80 100%)` 
        }} 
      />

      <div className="p-5">
        {/* Title + Time */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex-1">
            <h3
              className="font-semibold text-lg tracking-tight"
              style={{ 
                color: reminder.done ? "#9ca3af" : "#1f2937", 
                textDecoration: reminder.done ? "line-through" : "none",
                fontFamily: "'Inter', system-ui, -apple-system, sans-serif"
              }}
            >
              {reminder.title}
            </h3>
          </div>
          <div className="flex items-center gap-1.5">
            {/* Due badge */}
            {reminder.due && !reminder.done && (
              <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center">
                <DueIcon />
                Due
              </span>
            )}
            <div 
              className="text-xs font-medium px-2 py-1 rounded-md whitespace-nowrap flex items-center"
              style={{
                background: reminder.done ? "#f3f4f6" : "#f9fafb",
                color: reminder.done ? "#9ca3af" : "#6b7280",
                fontFamily: "'Inter', system-ui, -apple-system, sans-serif"
              }}
            >
              <TimeIcon />
              {reminder.time}
            </div>
          </div>
        </div>

        {/* Tags - Modern pill design */}
        {reminder.tags?.length > 0 && (
          <div className="flex gap-2 flex-wrap mb-3">
            {reminder.tags.map((tag) => (
              <span 
                key={tag.label} 
                className="px-2.5 py-1 rounded-full text-[11px] font-medium transition-all duration-200 hover:scale-105 backdrop-blur-sm"
                style={{ 
                  background: tag.bg || `${tag.color}15`,
                  color: tag.color,
                  border: `0.5px solid ${tag.color}30`,
                  fontFamily: "'Inter', system-ui, -apple-system, sans-serif"
                }}
              >
                {tag.label}
              </span>
            ))}
          </div>
        )}

        {/* Description - Modern card design */}
        {reminder.desc && (
          <div 
            className="text-sm leading-relaxed p-3 rounded-lg mb-4 transition-all duration-200 group-hover:shadow-sm"
            style={{ 
              background: "linear-gradient(135deg, #f8fafc 0%, #ffffff 100%)",
              borderLeft: `3px solid ${getStatusColor(reminder)}`,
              color: "#475569",
              fontFamily: "'Inter', system-ui, -apple-system, sans-serif"
            }}
          >
            {reminder.desc}
          </div>
        )}

        {/* Actions - Modern button design with icons */}
        <div className="flex items-center gap-2 pt-1">
          <button 
            onClick={() => onEdit?.(reminder)} 
            className="px-4 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 hover:shadow-md active:scale-95 flex items-center"
            style={{
              background: "linear-gradient(135deg, #f9fafb 0%, #ffffff 100%)",
              border: "1px solid #e5e7eb",
              color: "#4b5563",
              fontFamily: "'Inter', system-ui, -apple-system, sans-serif"
            }}
          >
            <EditIcon />
            Edit
          </button>
          <button 
            onClick={() => onDelete?.(reminder.id)} 
            className="px-4 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 hover:shadow-md active:scale-95 flex items-center"
            style={{
              background: "linear-gradient(135deg, #fef2f2 0%, #ffffff 100%)",
              border: "1px solid #fecaca",
              color: "#dc2626",
              fontFamily: "'Inter', system-ui, -apple-system, sans-serif"
            }}
          >
            <DeleteIcon />
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}