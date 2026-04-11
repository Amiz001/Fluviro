import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { reminderAPI, usageAPI, qualityAPI, userAPI } from "../../services/api";
import { useAuth } from "../../hooks/useAuth";
import { Ico } from "../../components/Icons";

const DASHBOARD_CARDS = [
  {
    title: "Total Units",
    className: "bg-[#00377F] text-white",
  },
  {
    title: "Estimated Bill",
    className: "bg-white text-[#1C1C1C]",
  },
  {
    title: "Household Water Quality",
    className: "bg-white text-[#1C1C1C]",
  },
  {
    title: "Tips",
    className: "text-white",
  },
];

const CONSERVATION_TIPS = [
  {
    type: "Water Usage",
    title: "Track Hidden Leaks Weekly",
    description:
      "Check taps, flush tanks, and outdoor lines every week. Fixing one small leak can save significant water each month.",
  },
  {
    type: "Water Usage",
    title: "Use Full Loads Only",
    description:
      "Run washing machines and dishwashers only with full loads to reduce water and energy use per cycle.",
  },
  {
    type: "Water Quality",
    title: "Avoid Chemical Drain Disposal",
    description:
      "Never pour paint, oil, or harsh cleaners into drains. Use approved disposal points to protect household water quality.",
  },
  {
    type: "Water Quality",
    title: "Clean Tanks And Filters Monthly",
    description:
      "Schedule monthly cleaning for storage tanks and filters to lower contamination risk and keep water quality stable.",
  },
];

//For the bar chart
const getEmptyMonthlyTrendData = () => {
  const now = new Date();

  return Array.from({ length: 6 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1);
    return {
      month: date.toLocaleString("en-US", { month: "short" }),
      usage: 0,
    };
  });
};

const formatActivityDate = (dateValue) => {
  if (!dateValue) return "-";
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleString("en-US", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

const formatReminderDate = (dateValue) => {
  if (!dateValue) return "-";
  const date = new Date(`${dateValue}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateValue;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
};

export default function Dashboard() {
  const [totalUsage, setTotalUsage] = useState(0);
  const [monthlyBill, setMonthlyBill] = useState(0);
  const [qualityScore, setQualityScore] = useState(null);
  const [qualityStatus, setQualityStatus] = useState("moderate");
  const [billMonthLabel, setBillMonthLabel] = useState(
    new Date().toLocaleString("en-US", { month: "long" }),
  );
  const [meterNames, setMeterNames] = useState([]);
  const [monthlyTrend, setMonthlyTrend] = useState(getEmptyMonthlyTrendData());
  const [recentActivities, setRecentActivities] = useState([]);
  const [activitiesLoading, setActivitiesLoading] = useState(false);
  const [reminders, setReminders] = useState([]);
  const [remindersLoading, setRemindersLoading] = useState(false);
  const [tipIndex, setTipIndex] = useState(0);
  const { user, isAuthenticated, isInitializing } = useAuth();

  useEffect(() => {
    const timer = setInterval(() => {
      setTipIndex((prev) => (prev + 1) % CONSERVATION_TIPS.length);
    }, 4500);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const loadSummary = async () => {
      if (isInitializing || !isAuthenticated) {
        return;
      }

      try {
        const response = await usageAPI.getDashboardSummary();
        const usage = response?.data?.usage;
        const bill = response?.data?.bill;
        setTotalUsage(
          Number(usage?.totalUsage ?? usage?.totalUnitsUsedCurrentMonth ?? 0),
        );
        setMonthlyBill(
          Number(bill?.amount ?? bill?.totalBillCurrentMonth ?? 0),
        );
        if (Number(bill?.month) >= 1 && Number(bill?.month) <= 12) {
          const year = Number(bill?.year) || new Date().getFullYear();
          setBillMonthLabel(
            new Date(year, Number(bill.month) - 1, 1).toLocaleString("en-US", {
              month: "long",
            }),
          );
        } else {
          setBillMonthLabel(
            new Date().toLocaleString("en-US", { month: "long" }),
          );
        }

        const trend = Array.isArray(usage?.monthlyTrend)
          ? usage.monthlyTrend.map((item) => ({
              month: item?.month || "",
              usage: Number(item?.usage || 0),
            }))
          : [];
        setMonthlyTrend(trend.length ? trend : getEmptyMonthlyTrendData());

        const namesFromSummaries = Array.isArray(usage?.meterSummaries)
          ? usage.meterSummaries
              .filter((m) => Number(m?.readingCount || 0) > 0)
              .map((m) => String(m?.meterName || "").trim())
              .filter(Boolean)
          : [];

        const namesFromUsages = Array.isArray(usage?.meterUsages)
          ? usage.meterUsages
              .map((m) => String(m?.meterName || "").trim())
              .filter(Boolean)
          : [];

        const names = namesFromSummaries.length
          ? namesFromSummaries
          : namesFromUsages;

        setMeterNames([...new Set(names)]);

        const userId = user?._id;
        if (userId) {
          try {
            const qualityResponse = await qualityAPI.getLatestLog(userId);
            const latest = qualityResponse?.data?.log;
            const nextScore = Number(latest?.household_water_quality);

            if (Number.isFinite(nextScore)) {
              setQualityScore(Math.max(0, Math.min(nextScore, 10)));
              setQualityStatus(String(latest?.status || "moderate"));
            } else {
              setQualityScore(null);
              setQualityStatus("moderate");
            }
          } catch (qualityError) {
            setQualityScore(null);
            setQualityStatus("moderate");
            console.error("Failed to fetch latest quality log:", qualityError);
          }
        } else {
          setQualityScore(null);
          setQualityStatus("moderate");
        }
      } catch (error) {
        console.error("Failed to fetch dashboard summary:", error);
        setTotalUsage(0);
        setMonthlyBill(0);
        setQualityScore(null);
        setQualityStatus("moderate");
        setBillMonthLabel(
          new Date().toLocaleString("en-US", { month: "long" }),
        );
        setMeterNames([]);
        setMonthlyTrend(getEmptyMonthlyTrendData());
      }
    };

    loadSummary();
  }, [isAuthenticated, isInitializing, user?._id]);

  useEffect(() => {
    const loadActivities = async () => {
      if (isInitializing || !isAuthenticated || !user?._id) {
        return;
      }

      setActivitiesLoading(true);
      try {
        const response = await userAPI.getUserActivities(user._id);
        const items = Array.isArray(response?.data) ? response.data : [];
        const recent = [...items]
          .sort((a, b) => new Date(b?.date || 0) - new Date(a?.date || 0))
          .slice(0, 8);
        setRecentActivities(recent);
      } catch (error) {
        console.error("Failed to fetch user activities:", error);
        setRecentActivities([]);
      } finally {
        setActivitiesLoading(false);
      }
    };

    loadActivities();
  }, [isAuthenticated, isInitializing, user?._id]);

  useEffect(() => {
    const loadReminders = async () => {
      if (isInitializing || !isAuthenticated || !user?._id) {
        return;
      }

      setRemindersLoading(true);
      try {
        const response = await reminderAPI.getReminders(user._id);
        const items = Array.isArray(response?.data) ? response.data : [];
        const recent = [...items]
          .sort(
            (a, b) =>
              new Date(`${a?.date || ""}T${a?.time || "00:00"}:00`) -
              new Date(`${b?.date || ""}T${b?.time || "00:00"}:00`),
          )
          .slice(0, 6);
        setReminders(recent);
      } catch (error) {
        console.error("Failed to fetch reminders:", error);
        setReminders([]);
      } finally {
        setRemindersLoading(false);
      }
    };

    loadReminders();
  }, [isAuthenticated, isInitializing, user?._id]);

  const qualityMeta =
    qualityStatus === "good"
      ? { label: "Good", color: "#16a34a", bg: "#dcfce7", text: "#166534" }
      : qualityStatus === "poor"
        ? {
            label: "Poor",
            color: "#dc2626",
            bg: "#fee2e2",
            text: "#991b1b",
          }
        : {
            label: "Moderate",
            color: "#d97706",
            bg: "#fef3c7",
            text: "#92400e",
          };

  const gaugeRadius = 36;
  const gaugeCenterX = 52;
  const gaugeCenterY = 46;
  const gaugeCircumference = Math.PI * gaugeRadius;
  const gaugeDash =
    qualityScore === null
      ? 0
      : gaugeCircumference * (Math.max(0, Math.min(qualityScore, 10)) / 10);

  const getCategoryStyle = (category) => {
    const value = String(category || "").toLowerCase();
    if (value === "vehicle") {
      return { chipBg: "#DBEAFE", chipText: "#1D4ED8", marker: "#3B82F6" };
    }
    if (value === "garden") {
      return { chipBg: "#DCFCE7", chipText: "#166534", marker: "#22C55E" };
    }
    if (value === "household") {
      return { chipBg: "#EDE9FE", chipText: "#5B21B6", marker: "#8B5CF6" };
    }
    if (value === "personal") {
      return { chipBg: "#E0F2FE", chipText: "#0C4A6E", marker: "#06B6D4" };
    }
    if (value === "recreational") {
      return { chipBg: "#FFEDD5", chipText: "#9A3412", marker: "#F97316" };
    }
    return { chipBg: "#E6EAFF", chipText: "#00377F", marker: "#2695EB" };
  };

  const getPollutionStyle = (pollution) => {
    if (pollution < 3) {
      return { bg: "#DCFCE7", text: "#166534", label: "Low" };
    }
    if (pollution < 6) {
      return { bg: "#FEF3C7", text: "#92400E", label: "Medium" };
    }
    if (pollution < 8.5) {
      return { bg: "#FFEDD5", text: "#9A3412", label: "High" };
    }
    return { bg: "#FEE2E2", text: "#991B1B", label: "Critical" };
  };

  const getReminderStyle = (index) => {
    const palette = [
      { bg: "#DBEAFE", text: "#1D4ED8", marker: "#3B82F6" },
      { bg: "#DCFCE7", text: "#166534", marker: "#22C55E" },
      { bg: "#EDE9FE", text: "#5B21B6", marker: "#8B5CF6" },
      { bg: "#FFEDD5", text: "#9A3412", marker: "#F97316" },
      { bg: "#FCE7F3", text: "#BE185D", marker: "#EC4899" },
      { bg: "#E0F2FE", text: "#0C4A6E", marker: "#06B6D4" },
    ];

    return palette[index % palette.length];
  };

  const latestAiSuggestion = recentActivities.find(
    (activity) => activity?.ecoFriendly_alternative?.suggestion,
  );
  const aiSuggestionText =
    latestAiSuggestion?.ecoFriendly_alternative?.suggestion || "";
  const aiSuggestionSource =
    latestAiSuggestion?.activityId?.name || latestAiSuggestion?.name || "";
  const activeTip = CONSERVATION_TIPS[tipIndex];

  return (
    <div className="flex flex-col gap-5 px-10 py-6">
      <div className="grid grid-cols-4 gap-4">
        {/*First row cards*/}
        {DASHBOARD_CARDS.map((card, i) => (
          <div
            key={i}
            className={`rounded-2xl p-6 card-lift min-h-[180px] ${card.className}`}
            style={
              i === 3
                ? {
                    background:
                      "linear-gradient(135deg,#00244f 0%,#00377F 55%,#1055a8 100%)",
                  }
                : undefined
            }
          >
            {i !== 3 && (
              <h3
                className={`text-sm font-semibold mb-4 ${i === 0 ? "text-blue-200" : "text-gray-500"}`}
              >
                {card.title}
              </h3>
            )}
            {i === 0 ? (
              <>
                <p className="text-5xl font-bold tracking-tight text-white">
                  {totalUsage.toFixed(2)}
                </p>
                <div className="mt-4 flex flex-wrap gap-1">
                  {meterNames.length > 0 ? (
                    meterNames.map((name) => (
                      <span
                        key={name}
                        className="rounded-full bg-white/20 px-4 py-1.5 text-xs font-semibold text-blue-100"
                      >
                        {name}
                      </span>
                    ))
                  ) : (
                    <span className="inline-flex rounded-full bg-white/20 px-4 py-1.5 text-xs text-blue-100/80">
                      No readings this month
                    </span>
                  )}
                </div>
              </>
            ) : null}

            {i === 1 ? (
              <div className="mt-3 flex flex-col gap-6">
                <p className="text-5xl font-bold tracking-tight text-[#1C1C1C]">
                  {monthlyBill.toFixed(2)}
                </p>
                <div className="flex flex-wrap gap-1">
                  <span className="inline-flex rounded-full bg-[#E6EAFF] px-4 py-1.5 text-xs font-semibold text-[#00377F]">
                    {billMonthLabel}
                  </span>
                </div>
              </div>
            ) : null}

            {i === 2 ? (
              qualityScore === null ? (
                <div className="mt-8 rounded-xl border border-[#E6EAFF] bg-[#F7F9FF] px-4 py-5">
                  <p className="text-sm font-semibold text-[#1C1C1C]">
                    Household Water Quality
                  </p>
                  <p className="mt-2 text-xs text-gray-500">
                    No quality data available yet
                  </p>
                </div>
              ) : (
                <div className="mt-2 flex items-center justify-between gap-3">
                  <div>
                    <p className="mt-2 text-5xl font-bold tracking-tight text-[#1C1C1C]">
                      {qualityScore.toFixed(1)}
                      <span className="ml-1 text-base font-semibold text-gray-400">
                        /10
                      </span>
                    </p>
                    <span
                      className="mt-3 inline-flex rounded-full px-3 py-1 text-xs font-semibold"
                      style={{
                        background: qualityMeta.bg,
                        color: qualityMeta.text,
                      }}
                    >
                      {qualityMeta.label}
                    </span>
                  </div>

                  <div className="shrink-0">
                    <svg width="150" height="80" viewBox="0 0 104 64">
                      <path
                        d={`M ${gaugeCenterX - gaugeRadius} ${gaugeCenterY} A ${gaugeRadius} ${gaugeRadius} 0 0 1 ${gaugeCenterX + gaugeRadius} ${gaugeCenterY}`}
                        fill="none"
                        stroke="#E6EAFF"
                        strokeWidth="11"
                        strokeLinecap="round"
                      />
                      <path
                        d={`M ${gaugeCenterX - gaugeRadius} ${gaugeCenterY} A ${gaugeRadius} ${gaugeRadius} 0 0 1 ${gaugeCenterX + gaugeRadius} ${gaugeCenterY}`}
                        fill="none"
                        stroke={qualityMeta.color}
                        strokeWidth="11"
                        strokeLinecap="round"
                        strokeDasharray={`${gaugeDash} ${gaugeCircumference}`}
                      />
                    </svg>
                  </div>
                </div>
              )
            ) : null}

            {i === 3 ? (
              <div className=" flex h-[128px] flex-col justify-between rounded-xl bg-transparent">
                <div>
                  <span className="inline-flex rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-blue-100">
                    {activeTip.type}
                  </span>
                  <p className="mt-2 text-sm font-bold text-white">
                    {activeTip.title}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-blue-100/85">
                    {activeTip.description}
                  </p>
                </div>

                <div className="mt-3 flex items-center gap-1.5">
                  {CONSERVATION_TIPS.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      aria-label={`Show tip ${idx + 1}`}
                      onClick={() => setTipIndex(idx)}
                      className={`h-1.5 rounded-full transition-all ${
                        idx === tipIndex ? "w-6 bg-white" : "w-2 bg-white/40"
                      }`}
                    />
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-12 gap-4">
        {/* Bar chart div*/}
        <div className="col-span-6 bg-white rounded-2xl p-6 min-h-[320px]">
          <h3 className="text-base font-bold text-[#1C1C1C]">
            Usage Over Months & Reminders
          </h3>

          {/* Bar chart - full width of the combined card */}
          <div className="mt-4 h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={monthlyTrend}
                margin={{ top: 4, right: 8, left: -20, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#E6EAFF"
                  vertical={false}
                />
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 11, fill: "#1C1C1C", opacity: 0.55 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 10, fill: "#1C1C1C", opacity: 0.45 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value) => [`${value} Units`, "Usage"]}
                  labelFormatter={(label) => `${label}`}
                />
                <Bar dataKey="usage" fill="#2695EB" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/*Activity list */}
        <div className="col-span-6 bg-white rounded-2xl p-6 min-h-[320px]">
          <h3 className="text-base font-bold text-[#1C1C1C]">
            User Activities
          </h3>

          <div className="mt-4 h-[240px] overflow-y-auto pr-1">
            {activitiesLoading ? (
              <div className="space-y-2">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div
                    key={index}
                    className="h-14 animate-pulse rounded-xl border border-[#E6EAFF] bg-[#F7F9FF]"
                  />
                ))}
              </div>
            ) : recentActivities.length === 0 ? (
              <div className="rounded-xl border border-[#E6EAFF] bg-[#F7F9FF] px-4 py-6 text-center">
                <p className="text-sm font-semibold text-[#1C1C1C]">
                  No activities yet
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  Your latest logged activities will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {recentActivities.map((activity, index) => {
                  const activityName =
                    activity?.activityId?.name || activity?.name || "Activity";
                  const category = activity?.activityId?.category || "General";
                  const waterUsed = Number(activity?.water_used || 0);
                  const pollution = Number(activity?.pollution_impact || 0);
                  const categoryStyle = getCategoryStyle(category);
                  const pollutionStyle = getPollutionStyle(pollution);

                  return (
                    <div
                      key={activity?._id || `${activityName}-${index}`}
                      className="rounded-xl border border-[#E6EAFF] px-3 py-2.5"
                      style={{
                        background:
                          index % 2 === 0
                            ? "linear-gradient(90deg,#FFFFFF 0%,#F8FAFF 100%)"
                            : "#FFFFFF",
                      }}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="mb-1 flex items-center gap-2">
                            <span
                              className="inline-block h-2.5 w-2.5 rounded-full"
                              style={{ background: categoryStyle.marker }}
                            />
                          </div>
                          <p className="text-sm font-semibold text-[#1C1C1C]">
                            {activityName}
                          </p>
                          <p className="text-xs text-gray-500">
                            {formatActivityDate(activity?.date)}
                          </p>
                        </div>
                        <span
                          className="rounded-full px-2 py-0.5 text-[11px] font-semibold"
                          style={{
                            background: categoryStyle.chipBg,
                            color: categoryStyle.chipText,
                          }}
                        >
                          {category}
                        </span>
                      </div>

                      <div className="mt-2 flex items-center gap-2 text-xs text-gray-600">
                        <span className="font-semibold text-[#1C1C1C]">
                          {waterUsed.toFixed(1)} L
                        </span>
                        <span className="text-gray-400">•</span>
                        <span>Pollution {pollution.toFixed(1)}</span>
                        <span
                          className="rounded-full px-2 py-0.5 text-[10px] font-bold"
                          style={{
                            background: pollutionStyle.bg,
                            color: pollutionStyle.text,
                          }}
                        >
                          {pollutionStyle.label}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-5 bg-white rounded-2xl p-6 min-h-[280px]">
          <h3 className="text-base font-bold text-[#1C1C1C]">
            Reminders & Notifications
          </h3>

          <div className="mt-4 h-[205px] overflow-y-auto pr-1">
            {remindersLoading ? (
              <div className="space-y-2">
                {Array.from({ length: 3 }).map((_, index) => (
                  <div
                    key={index}
                    className="h-20 animate-pulse rounded-xl border border-[#E6EAFF] bg-[#F7F9FF]"
                  />
                ))}
              </div>
            ) : reminders.length === 0 ? (
              <div className="rounded-xl border border-[#E6EAFF] bg-[#F7F9FF] px-4 py-6 text-center">
                <p className="text-sm font-semibold text-[#1C1C1C]">
                  No reminders found
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  Your saved reminders will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {reminders.map((reminder, index) => {
                  const reminderStyle = getReminderStyle(index);
                  const notifyChips = [];

                  if (reminder?.notifyEmail) notifyChips.push("Email");
                  if (reminder?.notifyNotification) notifyChips.push("In-app");

                  return (
                    <div
                      key={
                        reminder?._id ||
                        `${reminder?.title || "reminder"}-${index}`
                      }
                      className="rounded-xl border border-[#E6EAFF] px-3 py-2.5"
                      style={{
                        background:
                          index % 2 === 0
                            ? `linear-gradient(90deg, ${reminderStyle.bg}44 0%, #FFFFFF 65%, ${reminderStyle.bg}22 100%)`
                            : "#FFFFFF",
                        boxShadow: `inset 4px 0 0 ${reminderStyle.marker}`,
                      }}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-[#1C1C1C]">
                            {reminder?.title || "Reminder"}
                          </p>
                          <p className="text-xs text-gray-500">
                            {formatReminderDate(reminder?.date)} ·{" "}
                            {reminder?.time || "--:--"}
                          </p>
                        </div>
                        <span
                          className="rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide"
                          style={{
                            background: `linear-gradient(135deg, ${reminderStyle.bg} 0%, #FFFFFF 140%)`,
                            color: reminderStyle.text,
                            border: `1px solid ${reminderStyle.marker}33`,
                          }}
                        >
                          Reminder
                        </span>
                      </div>

                      <p className="mt-2 text-xs text-gray-600">
                        {reminder?.notes || "No notes available."}
                      </p>

                      <div className="mt-2 flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-wide">
                        {notifyChips.length > 0 ? (
                          notifyChips.map((chip) => (
                            <span
                              key={chip}
                              className="rounded-full px-2.5 py-0.5"
                              style={{
                                background: reminderStyle.bg,
                                color: reminderStyle.text,
                                border: `1px solid ${reminderStyle.marker}22`,
                              }}
                            >
                              {chip}
                            </span>
                          ))
                        ) : (
                          <span
                            className="rounded-full px-2.5 py-0.5"
                            style={{
                              background: "#F3F4F6",
                              color: "#6B7280",
                            }}
                          >
                            No alerts
                          </span>
                        )}
                        {reminder?.meterName ? (
                          <span
                            className="rounded-full px-2.5 py-0.5"
                            style={{
                              background: "#E6EAFF",
                              color: "#00377F",
                            }}
                          >
                            {reminder.meterName}
                          </span>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
        <div className="col-span-7 a-up" style={{ animationDelay: "0.2s" }}>
          <div
            className="rounded-2xl p-6 text-white overflow-hidden relative min-h-[280px]"
            style={{
              background:
                "linear-gradient(135deg,#00244f 0%,#00377F 55%,#1055a8 100%)",
            }}
          >
            <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-white/5" />
            <div className="absolute -right-2 -bottom-6 w-20 h-20 rounded-full bg-white/5" />

            <div className="flex items-center justify-between mb-4 relative">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
                  <span className="text-lg">
                    <Ico n="bird" />
                  </span>
                </div>
                <div>
                  <p className="text-base font-bold text-white">Buckbeak</p>
                  <p className="text-xs text-blue-300">Your AI Water Advisor</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {latestAiSuggestion && (
                  <span className="text-[10px] font-bold bg-white/15 text-blue-200 px-2.5 py-1 rounded-full">
                    {formatActivityDate(latestAiSuggestion.createdAt)}
                  </span>
                )}
                <button
                  type="button"
                  className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"
                  aria-label="AI suggestion"
                >
                  <span className="text-[11px] text-blue-200 font-bold">
                    AI
                  </span>
                </button>
              </div>
            </div>

            {aiSuggestionText ? (
              <div className="relative a-up">
                <div className="bg-white/10 rounded-xl p-4 border border-white/10">
                  <p className="text-sm text-blue-50 leading-relaxed">
                    {aiSuggestionText}
                  </p>
                  {aiSuggestionSource && (
                    <p className="text-xs text-blue-300 mt-2.5 flex items-center gap-1">
                      <span className="inline-block h-1.5 w-1.5 rounded-full bg-blue-300" />
                      Based on: {aiSuggestionSource}
                    </p>
                  )}
                </div>
                <p className="text-[10px] text-blue-400 mt-3 text-right">
                  ✦ Chatbot integration coming soon
                </p>
              </div>
            ) : activitiesLoading ? (
              <div className="flex items-center gap-2.5 bg-white/10 rounded-xl p-4">
                <div className="w-2 h-2 rounded-full bg-blue-300 pulse-d" />
                <p className="text-sm text-blue-200">
                  Generating your personalised suggestion…
                </p>
              </div>
            ) : (
              <div className="flex items-center gap-2.5 bg-white/10 rounded-xl p-4">
                <div className="w-2 h-2 rounded-full bg-blue-300 pulse-d" />
                <p className="text-sm text-blue-200">
                  No AI suggestion available yet
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
