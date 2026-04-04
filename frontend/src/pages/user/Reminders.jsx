import React, { useCallback, useEffect, useMemo, useState } from "react";
import CalendarView from "../../components/reminder/CalendarView";
import CurrentWeatherCard from "../../components/reminder/CurrentWeatherCard";
import RainTrigger from "../../components/reminder/RainTrigger";
import ReminderAdd from "../../components/reminder/ReminderAdd";
import ReminderCard from "../../components/reminder/ReminderCard";
import ReminderEdit from "../../components/reminder/ReminderEdit";
import StatCard from "../../components/reminder/StatCard";
import { notificationAPI, reminderAPI } from "../../services/api";
import { useAuth } from "../../hooks/useAuth";
import { jwtDecode } from "jwt-decode";
import Swal from "sweetalert2";

// Main reminders dashboard page.
const Reminders = () => {
  const { user } = useAuth();
  const [activeFilter, setActiveFilter] = useState("all");
  const [reminders, setReminders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingReminder, setEditingReminder] = useState(null);
  const [weatherData, setWeatherData] = useState({
    city: "",
    country: "",
    tempC: null,
    condition: "",
    feelsLike: null,
    isLive: false,
    locationName: "",
  });
  const [notificationCount, setNotificationCount] = useState(0);

  // Resolve current user id from auth context or saved token.
  const getUserId = useCallback(() => {
    if (user?._id) return user._id;
    if (user?.id) return user.id;

    const token = localStorage.getItem("accessToken");
    if (!token) return null;

    try {
      const decoded = jwtDecode(token);
      return decoded?.id || null;
    } catch {
      return null;
    }
  }, [user]);

  // Convert 24-hour time to 12-hour display format.
  const formatTime = useCallback((time24) => {
    const [h = "00", m = "00"] = String(time24 || "00:00").split(":");
    const hh = Number(h);
    if (Number.isNaN(hh)) return String(time24 || "");
    const period = hh >= 12 ? "PM" : "AM";
    const twelve = hh % 12 || 12;
    return `${twelve}:${m} ${period}`;
  }, []);

  // Build readable labels like Today/Tomorrow/date.
  const formatDateLabel = useCallback((dateStr) => {
    if (!dateStr) return "";
    const parsed = new Date(`${dateStr}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) return dateStr;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    const stamp = parsed.getTime();
    if (stamp === today.getTime()) return "Today";
    if (stamp === tomorrow.getTime()) return "Tomorrow";
    return parsed.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }, []);

  // Map API reminder data into UI-friendly card data.
  const mapReminderForUI = useCallback(
    (item) => {
      const dateTime = new Date(`${item.date}T${item.time || "00:00"}:00`);
      const isDue =
        !Number.isNaN(dateTime.getTime()) && dateTime.getTime() <= Date.now();

      return {
        ...item,
        id: item._id,
        rawTime: item.time,
        desc: item.notes || "",
        done: false,
        due: isDue,
        time: `${formatDateLabel(item.date)}, ${formatTime(item.time)}`,
        tags: [
          {
            label: isDue ? "Due now" : "Active",
            bg: isDue ? "#fee2e2" : "#dcfce7",
            color: isDue ? "#dc2626" : "#15803d",
          },
          {
            label: item.notifyEmail ? "Email" : "In-app",
            bg: "#e6faff",
            color: "#00377f",
          },
        ],
      };
    },
    [formatDateLabel, formatTime],
  );

  // Load reminders list for the logged-in user.
  const loadReminders = useCallback(async () => {
    const userId = getUserId();
    if (!userId) {
      setErrorMsg("Please login again to load reminders.");
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setErrorMsg("");
      const res = await reminderAPI.getReminders(userId);
      const list = Array.isArray(res.data)
        ? res.data.map(mapReminderForUI)
        : [];
      setReminders(list);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || "Failed to fetch reminders.");
    } finally {
      setIsLoading(false);
    }
  }, [getUserId, mapReminderForUI]);

  // Initial reminders load.
  useEffect(() => {
    loadReminders();
  }, [loadReminders]);

  // Load current weather card data.
  const loadCurrentWeather = useCallback(async () => {
    const userId = getUserId();
    if (!userId) return;

    try {
      const res = await reminderAPI.getCurrentWeather(userId);
      const payload = res?.data || {};

      setWeatherData({
        city:
          payload?.location?.city ||
          payload?.location?.name ||
          "Location unavailable",
        country: payload?.location?.country || "",
        tempC:
          typeof payload?.weather?.tempC === "number"
            ? payload.weather.tempC
            : null,
        condition:
          payload?.weather?.description ||
          payload?.weather?.condition ||
          "Weather unavailable",
        feelsLike:
          typeof payload?.weather?.feelsLike === "number"
            ? payload.weather.feelsLike
            : null,
        isLive: Boolean(payload?.isLive),
        locationName: payload?.location?.name || "",
      });
    } catch {
      setWeatherData((prev) => ({
        ...prev,
        isLive: false,
      }));
    }
  }, [getUserId]);

  // Refresh weather every minute.
  useEffect(() => {
    loadCurrentWeather();
    const intervalId = setInterval(loadCurrentWeather, 60000);
    return () => clearInterval(intervalId);
  }, [loadCurrentWeather]);

  // Load user notification count for stat card.
  const loadNotificationCount = useCallback(async () => {
    const userId = getUserId();
    if (!userId) return;

    try {
      const res = await notificationAPI.getUserNotifications(userId);
      const total =
        typeof res?.data?.count === "number"
          ? res.data.count
          : Array.isArray(res?.data?.data)
            ? res.data.data.length
            : 0;
      setNotificationCount(total);
    } catch {
      setNotificationCount(0);
    }
  }, [getUserId]);

  // Refresh notification count every minute.
  useEffect(() => {
    loadNotificationCount();
    const intervalId = setInterval(loadNotificationCount, 60000);
    return () => clearInterval(intervalId);
  }, [loadNotificationCount]);

  // Create a new reminder and refresh list.
  const handleCreateReminder = async (payload) => {
    const userId = getUserId();
    if (!userId) {
      Swal.fire({ icon: "warning", title: "Please login again" });
      return false;
    }

    try {
      setIsSaving(true);
      await reminderAPI.createReminder({ ...payload, userId });
      Swal.fire({
        icon: "success",
        title: "Reminder created",
        timer: 1500,
        showConfirmButton: false,
      });
      await loadReminders();
      return true;
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: err.response?.data?.message || "Create failed",
      });
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  // Open edit modal with selected reminder data.
  const handleEditOpen = (reminder) => {
    setEditingReminder(reminder);
    setShowEditModal(true);
  };

  // Update existing reminder and refresh list.
  const handleUpdateReminder = async (id, payload) => {
    try {
      setIsSaving(true);
      await reminderAPI.updateReminder(id, payload);
      Swal.fire({
        icon: "success",
        title: "Reminder updated",
        timer: 1500,
        showConfirmButton: false,
      });
      await loadReminders();
      return true;
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: err.response?.data?.message || "Update failed",
      });
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  // Confirm and delete reminder.
  const handleDeleteReminder = async (id) => {
    const result = await Swal.fire({
      title: "Delete this reminder?",
      text: "This action cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#dc2626",
    });

    if (!result.isConfirmed) return;

    try {
      await reminderAPI.deleteReminder(id);
      Swal.fire({
        icon: "success",
        title: "Reminder deleted",
        timer: 1400,
        showConfirmButton: false,
      });
      await loadReminders();
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: err.response?.data?.message || "Delete failed",
      });
    }
  };

  // Apply selected tab filter to reminders list.
  const filteredReminders = useMemo(() => {
    if (activeFilter === "active")
      return reminders.filter((item) => !item.done);
    if (activeFilter === "done") return reminders.filter((item) => item.done);
    return reminders;
  }, [activeFilter, reminders]);

  const Active = reminders.filter((item) => !item.done).length;
  const NotComplete = reminders.filter((item) => item.due && !item.done).length;

  // Convert counts to visible progress bar percentage.
  const toFillPct = useCallback(
    (count) => {
      if (!reminders.length || count <= 0) return "0%";
      const rawPct = Math.round((count / reminders.length) * 100);
      const visiblePct = Math.max(rawPct, 8);
      return `${Math.min(visiblePct, 100)}%`;
    },
    [reminders.length],
  );

  // Quick weather condition check for rain trigger card.
  const isRainNow = /rain|drizzle|thunder|shower/i.test(
    weatherData.condition || "",
  );

  // Build latest due reminder steps for rain trigger panel.
  const rainTriggerSteps = useMemo(() => {
    const now = Date.now();

    return reminders
      .map((item) => {
        const scheduledAt = new Date(
          `${item.date}T${item.rawTime || "00:00"}:00`,
        );
        if (
          Number.isNaN(scheduledAt.getTime()) ||
          scheduledAt.getTime() > now
        ) {
          return null;
        }

        return {
          id: item.id,
          name: item.title || "Reminder",
          desc: item.desc || "No description",
          time: item.time,
          sortKey: scheduledAt.getTime(),
          status: isRainNow ? "rain" : "normal",
        };
      })
      .filter(Boolean)
      .sort((a, b) => b.sortKey - a.sortKey)
      .slice(0, 3)
      .map((step) => {
        const cleaned = { ...step };
        delete cleaned.sortKey;
        return cleaned;
      });
  }, [reminders, isRainNow]);

  return (
    <div className="space-y-5 px-10 py-6 ">
      {/*Header */}
      <div>
        <h1 className="text-[22px] font-bold text-[#1C1C1C] tracking-tight leading-tight">
          Reminders
        </h1>
        <p className="text-sm text-[#1C1C1C] opacity-60 mt-2">
          Stay ahead of maintenance and audits.
        </p>
      </div>
      {/* Top stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 md:gap-4">
        <StatCard
          value={String(Active).padStart(2, "0")}
          label="Active reminders"
          fillPct={toFillPct(Active)}
          color="#2695eb"
        />
        <StatCard
          value={String(NotComplete).padStart(2, "0")}
          label="Completed"
          fillPct={toFillPct(NotComplete)}
          color="#16a34a"
        />
        <StatCard
          value={String(notificationCount).padStart(2, "0")}
          label="Notifications"
          fillPct={toFillPct(notificationCount)}
          color="#64748b"
        />
      </div>

      {/* Main layout: reminders list + right sidebar widgets */}
      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,2fr)_360px] gap-4 md:gap-5 items-start">
        <section className="space-y-4">
          <div className="flex items-center gap-2 md:gap-3">
            <button
              onClick={() => setShowAddModal(true)}
              className="flex-1 rounded-xl bg-[#2695eb] hover:bg-[#1f87d7] text-white py-2.5 px-4 text-[14px] md:text-[16px] font-medium transition-colors"
            >
              + Add new reminder
            </button>
          </div>

          <div className="flex items-center justify-between gap-3">
            <h3 className="text-[16px] tracking-[0.18em] text-[#64748b] uppercase font-semibold">
              All reminders
            </h3>
            <div className="bg-[#f1f5f9] border border-slate-200 rounded-xl p-1 flex items-center gap-1">
              <button
                onClick={() => setActiveFilter("all")}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                  activeFilter === "all"
                    ? "bg-[#00377f] text-white"
                    : "text-slate-600 hover:bg-white"
                }`}
              >
                All
              </button>
              <button
                onClick={() => setActiveFilter("active")}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                  activeFilter === "active"
                    ? "bg-[#00377f] text-white"
                    : "text-slate-600 hover:bg-white"
                }`}
              >
                Active
              </button>
              <button
                onClick={() => setActiveFilter("done")}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                  activeFilter === "done"
                    ? "bg-[#00377f] text-white"
                    : "text-slate-600 hover:bg-white"
                }`}
              >
                Done
              </button>
            </div>
          </div>

          {isLoading && (
            <div className="text-sm text-slate-500">Loading reminders...</div>
          )}
          {!isLoading && errorMsg && (
            <div className="text-sm text-red-600">{errorMsg}</div>
          )}
          {!isLoading && !errorMsg && filteredReminders.length === 0 && (
            <div className="text-sm text-slate-500 bg-white border border-slate-200 rounded-xl p-4">
              No reminders found.
            </div>
          )}

          {!isLoading && !errorMsg && filteredReminders.length > 0 && (
            <div className="space-y-3">
              {filteredReminders.map((item) => (
                <ReminderCard
                  key={item.id}
                  reminder={item}
                  onEdit={handleEditOpen}
                  onDelete={handleDeleteReminder}
                />
              ))}
            </div>
          )}
        </section>

        <aside className="space-y-4 xl:sticky xl:top-4">
          <CurrentWeatherCard
            city={weatherData.city}
            country={weatherData.country}
            tempC={weatherData.tempC}
            condition={weatherData.condition}
            feelsLike={weatherData.feelsLike}
            isLive={weatherData.isLive}
          />
          <RainTrigger steps={rainTriggerSteps} />
          <CalendarView reminders={reminders} onDateSelect={() => {}} />
        </aside>
      </div>

      {showAddModal && (
        <>
          {/* Add reminder modal */}
          <ReminderAdd
            onClose={() => setShowAddModal(false)}
            onSave={handleCreateReminder}
          />
        </>
      )}

      {showEditModal && editingReminder && (
        <>
          {/* Edit reminder modal */}
          <ReminderEdit
            reminder={editingReminder}
            onClose={() => {
              setShowEditModal(false);
              setEditingReminder(null);
            }}
            onSave={handleUpdateReminder}
          />
        </>
      )}

      {isSaving && (
        <div className="text-sm text-slate-500">Saving changes...</div>
      )}
    </div>
  );
};

export default Reminders;
