import { useEffect, useMemo, useState } from "react";
import CalendarView from "../../components/reminder/CalendarView";
import CurrentWeatherCard from "../../components/reminder/CurrentWeatherCard";
import ExportModal from "../../components/reminder/ExportModal";
import RainTriggerSteps from "../../components/reminder/RainTrigger";
import ReminderAdd from "../../components/reminder/ReminderAdd";
import ReminderCard from "../../components/reminder/ReminderCard";
import StatCard from "../../components/reminder/StatCard";
import { reminderAPI } from "../../services/api";
import { useAuth } from "../../hooks/useAuth";

const LEGEND = [
  ["#ef4444", "Due now"],
  ["#2695eb", "Active"],
  ["#cbd5e1", "Completed"],
];

const FILTERS = ["All", "Active", "Done"];
const TEMP_USER_ID = "6992db5cd2d82cc88e1ec0e0";

const INITIAL_REMINDERS = [];
const INITIAL_NOTIFICATIONS = [];

function filterReminders(reminders, activeFilter) {
  if (activeFilter === "Active") return reminders.filter((r) => !r.done);
  if (activeFilter === "Done") return reminders.filter((r) => r.done);
  return reminders;
}

function calculateStats(reminders, notifications) {
  const active = reminders.filter((r) => !r.done).length;
  const dueNow = reminders.filter((r) => r.due && !r.done).length;
  const completed = reminders.filter((r) => r.done).length;

  void notifications;

  return { active, dueNow, completed };
}

function getNextDateFromDay(dayName) {
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const target = days.indexOf(dayName);
  const now = new Date();
  if (target < 0) return now.toISOString().slice(0, 10);

  const today = now.getDay();
  const delta = (target - today + 7) % 7;
  const next = new Date(now);
  next.setDate(now.getDate() + delta);

  const y = next.getFullYear();
  const m = `${next.getMonth() + 1}`.padStart(2, "0");
  const d = `${next.getDate()}`.padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function toUiReminder(apiReminder) {
  const normalizedDate = apiReminder.date || getNextDateFromDay(apiReminder.day);
  const normalizedTime = apiReminder.time || apiReminder.scheduledTime || "";

  return {
    id: apiReminder._id,
    title: apiReminder.title,
    time: normalizedTime,
    date: normalizedDate,
    due: false,
    done: false,
    desc: apiReminder.notes || apiReminder.message || "",
    notifyEmail: !!apiReminder.notifyEmail,
    notifyNotification: !!apiReminder.notifyNotification,
    tags: [{ label: "Active", bg: "#f0fdf4", color: "#16a34a" }],
  };
}

export default function ReminderDashboard() {
  const { user } = useAuth();
  const activeUserId = user?._id || TEMP_USER_ID;

  const [reminders, setReminders] = useState(INITIAL_REMINDERS);
  const [activeFilter, setActiveFilter] = useState("All");
  const [showExport, setShowExport] = useState(false);
  const [showReminderAdd, setShowReminderAdd] = useState(false);
  const [editingReminder, setEditingReminder] = useState(null);
  const [notifications] = useState(INITIAL_NOTIFICATIONS);

  useEffect(() => {
    const loadReminders = async () => {
      if (!activeUserId) {
        setReminders([]);
        return;
      }

      try {
        const response = await reminderAPI.getReminders(activeUserId);
        setReminders((response.data || []).map(toUiReminder));
      } catch (error) {
        console.error("Failed to fetch reminders", error);
      }
    };

    loadReminders();
  }, [activeUserId]);

  const filteredReminders = useMemo(
    () => filterReminders(reminders, activeFilter),
    [activeFilter, reminders]
  );

  const stats = useMemo(
    () => calculateStats(reminders, notifications),
    [reminders, notifications]
  );

  const totalReminders = reminders.length || 1;

  const handleDeleteReminder = async (id) => {
    if (!window.confirm("Are you sure you want to delete this reminder?")) return;

    try {
      await reminderAPI.deleteReminder(id);
      setReminders((prev) => prev.filter((r) => r.id !== id));
    } catch (error) {
      console.error("Failed to delete reminder", error);
      window.alert("Failed to delete reminder.");
    }
  };

  const handleEditReminder = (reminder) => {
    setEditingReminder(reminder);
    setShowReminderAdd(true);
  };

  const handleSaveReminder = async (form) => {
    if (!form?.title || !form?.date || !form?.time) return false;

    const payload = {
      userId: activeUserId,
      title: form.title,
      notes: form.notes?.trim() || "",
      time: form.time,
      date: form.date,
      notifyEmail: !!form.notifyEmail,
      notifyNotification: !!form.notifyNotification,
    };

    if (editingReminder) {
      try {
        const response = await reminderAPI.updateReminder(editingReminder.id, payload);
        const updated = toUiReminder(
          response.data?.reminder || {
            ...payload,
            _id: editingReminder.id,
            time: form.time,
            date: form.date,
          }
        );

        setReminders((prev) =>
          prev.map((r) => (r.id === editingReminder.id ? { ...r, ...updated } : r))
        );
      } catch (error) {
        console.error("Failed to update reminder", error);
        window.alert(error?.response?.data?.message || "Failed to update reminder.");
        return false;
      } finally {
        setEditingReminder(null);
      }
    } else {
      try {
        const response = await reminderAPI.createReminder(payload);
        const created = toUiReminder(
          response.data?.reminder || {
            ...payload,
            _id: `${Date.now()}`,
            time: form.time,
            date: form.date,
          }
        );

        setReminders((prev) => [created, ...prev]);
      } catch (error) {
        console.error("Failed to create reminder", error);
        window.alert(error?.response?.data?.message || "Failed to create reminder.");
        return false;
      }
    }

    return true;
  };

  return (
    <div>
      <div className="min-h-[700px] max-w-[1400px] mx-auto rounded-2xl border border-slate-200 overflow-hidden">
        <div className="flex flex-col overflow-hidden" style={{ background: "#f1f2fc" }}>

          {/* Stat Cards */}
          <div className="grid gap-3.5 px-7 pt-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            <StatCard value={stats.active} label="Active reminders" fillPct={`${(stats.active / totalReminders) * 100}%`} color="#2695eb" />
            <StatCard value={stats.dueNow} label="Due now" fillPct={`${(stats.dueNow / totalReminders) * 100}%`} color="#ef4444" />
            <StatCard value={stats.completed} label="Completed" fillPct={`${(stats.completed / totalReminders) * 100}%`} color="#16a34a" />
          </div>

          <div className="grid gap-4 px-7 pt-4 pb-6 flex-1 grid-cols-1 lg:grid-cols-[1fr_350px]">

            {/* Left */}
            <div>
              <div className="flex gap-2 mb-3.5 flex-col sm:flex-row">
                <button
                  onClick={() => setShowReminderAdd(true)}
                  className="flex-1 py-3.5 rounded-xl text-white text-[13px] font-semibold hover:opacity-90"
                  style={{ background: "linear-gradient(135deg, #2695eb, #1560bd)" }}
                >
                  + Add New Reminder
                </button>

                <button
                  onClick={() => setShowExport(true)}
                  className="px-4 py-3.5 rounded-xl text-[13px] font-semibold border border-slate-200 bg-white text-gray-700 hover:bg-gray-50"
                >
                  Export Data
                </button>
              </div>

              <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                <span className="text-[10.5px] font-bold text-gray-500 uppercase tracking-[0.1em]">
                  All Reminders
                </span>

                <div className="flex bg-white rounded-[9px] p-[3px] border border-slate-200 gap-0.5">
                  {FILTERS.map((filter) => (
                    <button
                      key={filter}
                      onClick={() => setActiveFilter(filter)}
                      className="px-3.5 py-[5px] rounded-[7px] text-[11.5px] font-semibold"
                      style={
                        activeFilter === filter
                          ? { background: "#00377f", color: "#fff" }
                          : { background: "transparent", color: "#6b7280" }
                      }
                    >
                      {filter}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-2.5 max-h-[600px] overflow-y-auto pr-2">
                {filteredReminders.length > 0 ? (
                  filteredReminders.map((reminder) => (
                    <ReminderCard
                      key={reminder.id}
                      reminder={reminder}
                      onEdit={handleEditReminder}
                      onDelete={handleDeleteReminder}
                    />
                  ))
                ) : (
                  <div className="text-center py-12">
                    <p className="text-gray-500">No reminders found</p>
                  </div>
                )}
              </div>
            </div>

            {/* Right */}
            <div className="flex flex-col gap-3.5">
              <CurrentWeatherCard />
              <RainTriggerSteps />
              <CalendarView reminders={reminders} />
            </div>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-3 flex items-center gap-4 flex-wrap text-[10.5px] text-gray-500">
        {LEGEND.map(([color, label]) => (
          <div key={label} className="flex items-center gap-1.5">
            <span className="inline-block w-2.5" style={{ height: 3, background: color }} />
            <span>{label}</span>
          </div>
        ))}
        <span className="ml-auto text-gray-400">
          Features: Weather, Rain Trigger, Calendar, Export
        </span>
      </div>

      {showExport && <ExportModal reminders={filteredReminders} onClose={() => setShowExport(false)} />}
      {showReminderAdd && (
        <ReminderAdd
          reminder={editingReminder}
          onClose={() => {
            setShowReminderAdd(false);
            setEditingReminder(null);
          }}
          onSave={handleSaveReminder}
        />
      )}
    </div>
  );
}