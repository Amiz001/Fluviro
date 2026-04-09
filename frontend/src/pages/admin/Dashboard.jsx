import { useEffect, useMemo, useState } from "react";
import { Ico } from "../../components/Icons.jsx";
import { adminAPI, reminderAPI } from "../../services/api";

const formatDateLabel = (value) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleString("en-US", {
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatReminderDate = (dateValue, timeValue) => {
  if (!dateValue) return "-";
  const date = new Date(`${dateValue}T${timeValue || "00:00"}:00`);
  if (Number.isNaN(date.getTime())) return `${dateValue} ${timeValue || ""}`.trim();
  return date.toLocaleString("en-US", {
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const resolveUserRef = (candidate) => {
  if (!candidate) return "";
  if (typeof candidate === "string") return candidate;
  if (typeof candidate === "object") return candidate._id || candidate.id || "";
  return String(candidate);
};

const getLast7DayReadings = (readings) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (6 - index));
    return {
      key: date.toISOString().slice(0, 10),
      label: date.toLocaleString("en-US", { weekday: "short" }).slice(0, 1),
      value: 0,
    };
  });

  const indexMap = new Map(days.map((item, index) => [item.key, index]));

  readings.forEach((reading) => {
    const readingDate = new Date(reading?.timeStamp);
    if (Number.isNaN(readingDate.getTime())) return;
    const key = new Date(
      readingDate.getFullYear(),
      readingDate.getMonth(),
      readingDate.getDate(),
    )
      .toISOString()
      .slice(0, 10);

    const idx = indexMap.get(key);
    if (idx !== undefined) {
      days[idx].value += 1;
    }
  });

  return days;
};

export default function Dashboard() {
  const [users, setUsers] = useState([]);
  const [meters, setMeters] = useState([]);
  const [readings, setReadings] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadAdminDashboard = async () => {
      try {
        setIsLoading(true);
        setError("");

        const [usersRes, metersRes, readingsRes, remindersRes] = await Promise.all([
          adminAPI.getAllUsers(),
          adminAPI.getAllMeters(),
          adminAPI.getAllMeterReadings(),
          reminderAPI.getReminders(),
        ]);

        setUsers(Array.isArray(usersRes?.data) ? usersRes.data : []);
        setMeters(Array.isArray(metersRes?.data?.waterMeters) ? metersRes.data.waterMeters : []);
        setReadings(Array.isArray(readingsRes?.data) ? readingsRes.data : []);
        setReminders(Array.isArray(remindersRes?.data) ? remindersRes.data : []);
      } catch (err) {
        console.error("Failed to load admin dashboard:", err);
        setError(err.response?.data?.message || "Failed to load admin dashboard data.");
      } finally {
        setIsLoading(false);
      }
    };

    loadAdminDashboard();
  }, []);

  const summary = useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const verifiedUsers = users.filter((user) => user?.isVerified).length;
    const adminUsers = users.filter((user) => String(user?.role || "").toLowerCase() === "admin").length;

    const currentMonthReadings = readings.filter((reading) => {
      const timestamp = new Date(reading?.timeStamp);
      return (
        !Number.isNaN(timestamp.getTime()) &&
        timestamp.getMonth() === currentMonth &&
        timestamp.getFullYear() === currentYear
      );
    }).length;

    const usersWithMeters = new Set(meters.map((meter) => resolveUserRef(meter?.userId)).filter(Boolean));
    const usersWithoutMeters = users.filter((user) => !usersWithMeters.has(resolveUserRef(user))).length;

    return {
      totalUsers: users.length,
      verifiedUsers,
      adminUsers,
      totalMeters: meters.length,
      currentMonthReadings,
      usersWithoutMeters,
    };
  }, [meters, readings, users]);

  const weekData = useMemo(() => getLast7DayReadings(readings), [readings]);
  const maxWeekValue = Math.max(...weekData.map((item) => item.value), 1);

  const upcomingReminders = useMemo(() => {
    return [...reminders]
      .sort(
        (a, b) =>
          new Date(`${a?.date || ""}T${a?.time || "00:00"}:00`) -
          new Date(`${b?.date || ""}T${b?.time || "00:00"}:00`),
      )
      .slice(0, 5);
  }, [reminders]);

  const latestMeters = useMemo(() => {
    return [...meters]
      .sort((a, b) => new Date(b?.createdAt || 0) - new Date(a?.createdAt || 0))
      .slice(0, 5);
  }, [meters]);

  const latestUsers = useMemo(() => {
    return [...users]
      .sort((a, b) => new Date(b?.createdAt || 0) - new Date(a?.createdAt || 0))
      .slice(0, 6);
  }, [users]);

  const unverifiedUsers = useMemo(() => {
    return [...users]
      .filter((user) => !user?.isVerified)
      .sort((a, b) => new Date(b?.createdAt || 0) - new Date(a?.createdAt || 0))
      .slice(0, 5);
  }, [users]);

  const verificationRate = summary.totalUsers
    ? Math.round((summary.verifiedUsers / summary.totalUsers) * 100)
    : 0;

  const gaugeRadius = 70;
  const gaugeCenterX = 90;
  const gaugeCenterY = 90;
  const gaugeCircumference = 2 * Math.PI * gaugeRadius;
  const gaugeArc = gaugeCircumference * 0.75;
  const gaugeFilled = gaugeArc * (verificationRate / 100);

  if (isLoading) {
    return (
      <div className="flex flex-col gap-5 p-7">
        <div className="grid grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-[160px] rounded-2xl bg-white animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-12 gap-4">
          <div className="col-span-5 h-[280px] rounded-2xl bg-white animate-pulse" />
          <div className="col-span-3 h-[280px] rounded-2xl bg-white animate-pulse" />
          <div className="col-span-4 h-[280px] rounded-2xl bg-white animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5 p-7">
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-4 gap-4">
        {[
          {
            label: "Total Users",
            val: String(summary.totalUsers),
            sub: `${summary.adminUsers} admin accounts`,
            filled: true,
          },
          {
            label: "Verified Users",
            val: String(summary.verifiedUsers),
            sub: `${verificationRate}% verification rate`,
            filled: false,
          },
          {
            label: "Total Water Meters",
            val: String(summary.totalMeters),
            sub: `${summary.usersWithoutMeters} users without meter`,
            filled: false,
          },
          {
            label: "Month Readings",
            val: String(summary.currentMonthReadings),
            sub: new Date().toLocaleString("en-US", { month: "long", year: "numeric" }),
            filled: false,
          },
        ].map((card, i) => (
          <div
            key={i}
            className={`rounded-2xl p-6 card-lift ${card.filled ? "bg-[#00377F] text-white" : "bg-white text-[#1C1C1C]"}`}
          >
            <div className="mb-4 flex items-center justify-between">
              <span className={`text-sm font-semibold ${card.filled ? "text-blue-200" : "text-gray-500"}`}>
                {card.label}
              </span>
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full border ${card.filled ? "border-blue-400 text-blue-300" : "border-gray-200 text-gray-400"}`}
              >
                <Ico n="arrowOut" size={13} />
              </div>
            </div>
            <p className={`mb-3 text-5xl font-bold tracking-tight ${card.filled ? "text-white" : "text-[#1C1C1C]"}`}>
              {card.val}
            </p>
            <span className={`text-xs ${card.filled ? "text-blue-200" : "text-gray-400"}`}>{card.sub}</span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-5 rounded-2xl bg-white p-6 h-[280px] flex flex-col">
          <h3 className="text-base font-bold text-[#1C1C1C]">Reading Activity</h3>
          <p className="mt-0.5 mb-4 text-xs text-gray-400">New meter readings captured in the last 7 days</p>
          <div className="rounded-xl border border-[#E6EAFF] bg-[#F8FAFF] px-3 pt-14 pb-2 flex-1">
          <div className="flex h-24 items-end gap-2">
            {weekData.map((item, index) => (
              <div key={`${item.label}-${index}`} className="flex flex-1 flex-col items-center gap-1.5">
                <div className="relative flex w-full items-end" style={{ height: 88 }}>
                  <span className="absolute -top-4 left-1/2 -translate-x-1/2 text-[10px] font-bold text-[#2695EB]">
                    {item.value}
                  </span>
                  <div
                    className="w-full rounded-xl"
                    style={{
                      height: `${(item.value / maxWeekValue) * 100}%`,
                      background:
                        item.value === maxWeekValue
                          ? "linear-gradient(180deg,#2695EB,#00377F)"
                          : "repeating-linear-gradient(135deg,#E6EAFF 0,#E6EAFF 3px,#c7d2fe 3px,#c7d2fe 6px)",
                    }}
                  />
                </div>
                <span className="text-[11px] font-medium text-gray-400">{item.label}</span>
              </div>
            ))}
          </div>
          </div>
        </div>

        <div className="col-span-3 rounded-2xl bg-white p-6 h-[280px] flex flex-col">
          <h3 className="mb-3 text-base font-bold text-[#1C1C1C]">Upcoming Reminders</h3>
          <div className="space-y-3 flex-1 overflow-y-auto pr-1">
            {upcomingReminders.length === 0 ? (
              <p className="text-xs text-gray-400">No upcoming reminders found.</p>
            ) : (
              upcomingReminders.map((item) => (
                <div key={item?._id || `${item?.title}-${item?.date}`} className="rounded-xl border border-[#E6EAFF] p-3">
                  <p className="text-sm font-semibold text-[#1C1C1C]">{item?.title || "Reminder"}</p>
                  <p className="mt-1 text-xs text-gray-400">{formatReminderDate(item?.date, item?.time)}</p>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="col-span-4 rounded-2xl bg-white p-6 h-[280px] flex flex-col">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-bold text-[#1C1C1C]">Latest Meters</h3>
            <span className="rounded-lg bg-[#E6EAFF] px-3 py-1.5 text-xs font-semibold text-[#2695EB]">
              {summary.totalMeters} total
            </span>
          </div>

          <div className="flex flex-col gap-3.5 flex-1 overflow-y-auto pr-1">
            {latestMeters.length === 0 ? (
              <p className="text-xs text-gray-400">No meter records found.</p>
            ) : (
              latestMeters.map((meter, index) => {
                const meterName = meter?.meterName || meter?.name || "Meter";
                const owner = meter?.userId?.email || "Unknown owner";
                return (
                  <div key={meter?._id || `${meterName}-${index}`} className="flex items-center gap-3">
                    <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl bg-[#E6EAFF] text-[#2695EB]">
                      <Ico n="droplet" size={14} />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#1C1C1C]">{meterName}</p>
                      <p className="truncate text-xs text-gray-400">{owner}</p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-5 rounded-2xl bg-white p-6">
          <h3 className="mb-4 text-base font-bold text-[#1C1C1C]">Recent Users</h3>
          <div className="space-y-3.5">
            {latestUsers.length === 0 ? (
              <p className="text-xs text-gray-400">No users found.</p>
            ) : (
              latestUsers.map((item) => {
                const displayName = `${item?.fname || ""} ${item?.lname || ""}`.trim() || item?.email || "User";
                const isVerified = Boolean(item?.isVerified);
                const role = String(item?.role || "user");

                return (
                  <div key={item?._id || item?.email} className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#1C1C1C]">{displayName}</p>
                      <p className="truncate text-xs text-gray-400">{item?.email || "-"}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-[#E6EAFF] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#00377F]">
                        {role}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${isVerified ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}
                      >
                        {isVerified ? "Verified" : "Pending"}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="col-span-4 rounded-2xl bg-white p-6">
          <h3 className="mb-3 text-base font-bold text-[#1C1C1C]">Verification Progress</h3>
          <div className="flex items-center justify-center">
            <svg width="180" height="180" viewBox="0 0 180 180">
              <circle
                cx={gaugeCenterX}
                cy={gaugeCenterY}
                r={gaugeRadius}
                fill="none"
                stroke="#E6EAFF"
                strokeWidth="20"
                strokeLinecap="round"
                strokeDasharray={`${gaugeArc} ${gaugeCircumference}`}
                transform={`rotate(135 ${gaugeCenterX} ${gaugeCenterY})`}
              />
              <circle
                cx={gaugeCenterX}
                cy={gaugeCenterY}
                r={gaugeRadius}
                fill="none"
                stroke="#2695EB"
                strokeWidth="20"
                strokeLinecap="round"
                strokeDasharray={`${gaugeFilled} ${gaugeCircumference}`}
                transform={`rotate(135 ${gaugeCenterX} ${gaugeCenterY})`}
              />
              <text
                x={gaugeCenterX}
                y={gaugeCenterY - 4}
                textAnchor="middle"
                fontSize="22"
                fontWeight="800"
                fill="#1C1C1C"
              >
                {verificationRate}%
              </text>
              <text
                x={gaugeCenterX}
                y={gaugeCenterY + 16}
                textAnchor="middle"
                fontSize="10"
                fill="#9CA3AF"
              >
                Verified Accounts
              </text>
            </svg>
          </div>

          <div className="mt-2 rounded-xl border border-[#E6EAFF] bg-[#F8FAFF] p-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">Unverified Accounts</p>
            <div className="mt-2 max-h-[120px] space-y-2 overflow-y-auto pr-1">
              {unverifiedUsers.length === 0 ? (
                <p className="text-xs text-gray-400">All accounts are verified.</p>
              ) : (
                unverifiedUsers.map((item) => {
                  const displayName = `${item?.fname || ""} ${item?.lname || ""}`.trim() || "User";
                  return (
                    <div key={item?._id || item?.email} className="flex items-center justify-between gap-2 rounded-lg bg-white px-2.5 py-2">
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-[#1C1C1C]">{displayName}</p>
                        <p className="truncate text-[11px] text-gray-400">{item?.email || "-"}</p>
                      </div>
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                        Pending
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        <div
          className="col-span-3 rounded-2xl p-6 text-white"
          style={{ background: "linear-gradient(135deg,#001a40 0%,#00377F 70%,#003d8f 100%)" }}
        >
          <h3 className="mb-4 text-sm font-bold text-blue-200">System Snapshot</h3>
          <div className="space-y-3">
            <div className="rounded-xl bg-white/10 p-3">
              <p className="text-xs text-blue-200">Unverified Users</p>
              <p className="mt-1 text-2xl font-bold text-white">{summary.totalUsers - summary.verifiedUsers}</p>
            </div>
            <div className="rounded-xl bg-white/10 p-3">
              <p className="text-xs text-blue-200">Users Without Meter</p>
              <p className="mt-1 text-2xl font-bold text-white">{summary.usersWithoutMeters}</p>
            </div>
            <div className="rounded-xl bg-white/10 p-3">
              <p className="text-xs text-blue-200">Latest Reading</p>
              <p className="mt-1 text-xs text-white">
                {readings.length > 0
                  ? formatDateLabel(
                      [...readings].sort(
                        (a, b) => new Date(b?.timeStamp || 0) - new Date(a?.timeStamp || 0),
                      )[0]?.timeStamp,
                    )
                  : "No readings yet"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
