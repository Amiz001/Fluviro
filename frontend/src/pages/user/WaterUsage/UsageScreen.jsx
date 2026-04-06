import { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { useNavigate } from "react-router-dom";
import { createPortal } from "react-dom";
import { usageAPI, meterAPI } from "../../../services/api";
import { useAuth } from "../../../hooks/useAuth";

const WEEK_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

//Empty chart if no data
const getEmptyWeeklyChartData = () =>
  WEEK_DAYS.map((day) => ({ day, usage: 0 }));

//Dividing data into week
const buildWeeklyChartData = (readings = []) => {
  if (!Array.isArray(readings) || readings.length === 0) {
    return getEmptyWeeklyChartData();
  }

  const groupedByDay = readings.reduce((acc, reading) => {
    const date = new Date(reading?.timeStamp);
    if (Number.isNaN(date.getTime())) {
      return acc;
    }

    //Short form of day name
    const dayKey = date.toLocaleString("en-US", { weekday: "short" });
    if (!acc[dayKey]) {
      acc[dayKey] = [];
    }
    acc[dayKey].push(reading);
    return acc;
  }, {});

  return WEEK_DAYS.map((day) => {
    const dayReadings = groupedByDay[day] || [];

    //Requires 2 reading to get the usage (A - B)
    if (dayReadings.length < 2) {
      return { day, usage: 0 };
    }

    const sortedByTime = [...dayReadings].sort(
      (a, b) => new Date(a.timeStamp) - new Date(b.timeStamp),
    );

    const dayUsage =
      Number(sortedByTime[sortedByTime.length - 1]?.reading || 0) -
      Number(sortedByTime[0]?.reading || 0);

    return {
      day,
      usage: Number(Math.max(dayUsage, 0).toFixed(2)),
    };
  });
};

const getWeeksInMonth = (month, year) => {
  const daysInMonth = new Date(year, month, 0).getDate();
  return Math.ceil(daysInMonth / 7);
};

const statusStyles = {
  Normal: "bg-[#E6FAFF] text-[#00377F]",
  High: "bg-[#FEE2E2] text-[#991B1B]",
  Low: "bg-[#F0EBE8] text-[#1C1C1C]",
};

const getUsageStatus = (usage) => {
  const numUsage = Number(usage || 0);
  if (numUsage > 85) return "High";
  if (numUsage < 50) return "Low";
  return "Normal";
};

const formatReadingDate = (timestamp) => {
  if (!timestamp) return "—";
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#00377F] text-white text-xs px-3 py-2 rounded-lg shadow-lg">
        <p className="font-medium">{label}</p>
        <p>{payload[0].value} Units</p>
      </div>
    );
  }
  return null;
};

const UsageScreen = () => {
  const { user, isInitializing } = useAuth();
  const navigate = useNavigate();

  const [showModal, setShowModal] = useState(false);
  const [showAddMeterModal, setShowAddMeterModal] = useState(false);
  const [form, setForm] = useState({
    meterName: "",
    reading: "",
    date: "",
    time: "",
  });
  const [newMeterForm, setNewMeterForm] = useState({
    meterName: "",
    locationString: "",
  });
  const [submitted, setSubmitted] = useState(false);
  const [submittingMeter, setSubmittingMeter] = useState(false);

  const [monthlyUsage, setMonthlyUsage] = useState(0);
  const [monthlyUsageMonth, setMonthlyUsageMonth] = useState("");
  const [weeklyUsage, setWeeklyUsage] = useState(0);
  const [weeklyChartData, setWeeklyChartData] = useState(
    getEmptyWeeklyChartData(),
  );
  const [weeklyDateRangeLabel, setWeeklyDateRangeLabel] = useState("");
  const [dailyUsage, setDailyUsage] = useState(0);
  const [dailyUsageLimit, setDailyUsageLimit] = useState(null);

  const now = new Date();
  const [selectedWeek, setSelectedWeek] = useState(
    Math.ceil(now.getDate() / 7),
  );
  const [selectedWeekMonth] = useState(now.getMonth() + 1);
  const [selectedWeekYear] = useState(now.getFullYear());

  const [meterReadings, setMeterReadings] = useState([]);
  const [selectedMeter, setSelectedMeter] = useState(null);
  const [waterMeters, setWaterMeters] = useState([]);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const currentMonthName = new Date().toLocaleString("en-US", {
    month: "long",
  });
  const availableWeeks = getWeeksInMonth(selectedWeekMonth, selectedWeekYear);
  const averageWeeklyUsage =
    weeklyChartData.reduce((sum, item) => sum + Number(item.usage || 0), 0) /
    weeklyChartData.length;

  const userId = user?._id;

  const isUserReady = Boolean(userId) && !isInitializing;

  const getLastReadingForMeter = (meterName) => {
    if (!meterName) {
      return null;
    }

    const matchingReadings = meterReadings
      .filter(
        (reading) =>
          reading?.meterName === meterName &&
          String(reading?.userId) === String(userId),
      )
      .sort((a, b) => new Date(b.timeStamp) - new Date(a.timeStamp));

    return matchingReadings[0] || null;
  };

  const activeMeterName = form.meterName || selectedMeter?.meterName || "";
  const lastReadingForActiveMeter = getLastReadingForMeter(activeMeterName);
  const currentMinReading =
    lastReadingForActiveMeter != null
      ? Number(lastReadingForActiveMeter.reading || 0)
      : null;
  const nextMinReading =
    currentMinReading != null
      ? Number((currentMinReading + 0.1).toFixed(1))
      : undefined;

  //Adding new water meter reading
  const handleSubmit = async (e) => {
    e.preventDefault();

    const meterName = form.meterName || selectedMeter?.meterName;
    const numericReading = Number(form.reading);

    if (!meterName || !form.reading || !form.date || !form.time) {
      window.alert("Please fill meter name, reading, date and time.");
      return;
    }

    if (Number.isNaN(numericReading)) {
      window.alert("Please enter a valid meter reading.");
      return;
    }

    const lastReading = getLastReadingForMeter(meterName);
    if (lastReading && numericReading <= Number(lastReading.reading || 0)) {
      window.alert(
        `Reading must be greater than last reading (${Number(lastReading.reading).toFixed(1)} m3) for ${meterName}.`,
      );
      return;
    }

    //converting to valid date time format
    const isoTimeStamp = new Date(`${form.date}T${form.time}:00`).toISOString();

    try {
      setSubmitted(true);

      await usageAPI.addMeterReading({
        userId,
        meterName,
        reading: numericReading,
        timeStamp: isoTimeStamp,
      });

      //Refreshing data
      await fetchMeterReadings();
      await fetchDailyUsage();
      await fetchWeeklyUsage();
      await fetchMonthlyUsage();

      setShowModal(false);
      setForm({
        meterName: selectedMeter?.meterName || "",
        reading: "",
        date: "",
        time: "",
      });
    } catch (error) {
      console.error("Failed to add meter reading:", error);
      const errorMessage =
        error.response?.data?.message || "Failed to save reading.";
      window.alert(errorMessage);
    } finally {
      setSubmitted(false);
    }
  };

  //Read all meter readings
  const fetchMeterReadings = async () => {
    try {
      if (!isUserReady) {
        setMeterReadings([]);
        return;
      }

      const response = await usageAPI.getMeterReadings();
      const allReadings = response?.data || [];
      const userReadings = allReadings.filter(
        (reading) => String(reading?.userId) === String(userId),
      );

      userReadings.sort(
        (a, b) => new Date(b?.timeStamp) - new Date(a?.timeStamp),
      );

      setMeterReadings(userReadings);
    } catch (error) {
      console.error("Failed to fetch meter readings:", error);
    }
  };

  //Retreive water meters available for the given user ID
  const fetchMeters = async (preferredMeterName = "") => {
    if (!isUserReady) {
      setWaterMeters([]);
      return;
    }

    try {
      const response = await meterAPI.getWaterMeters(userId);
      const meters = response?.data?.waterMeters || [];

      setWaterMeters(meters);

      const preferredMeter = preferredMeterName
        ? meters.find(
            (meter) => (meter?.meterName || meter?.name) === preferredMeterName,
          )
        : null;

      if (preferredMeter) {
        setSelectedMeter(preferredMeter);
      } else if (!selectedMeter && meters.length > 0) {
        setSelectedMeter(meters[0]);
      }
    } catch (error) {
      console.error("Failed to fetch water meters:", error);
    }
  };

  const handleAddMeterSubmit = async (e) => {
    e.preventDefault();

    const meterName = newMeterForm.meterName.trim();
    const locationString = newMeterForm.locationString.trim();

    if (!userId) {
      window.alert("Please login before adding a water meter.");
      return;
    }

    if (!meterName || !locationString) {
      window.alert("Please fill meter name and location.");
      return;
    }

    try {
      setSubmittingMeter(true);
      await meterAPI.addWaterMeter({
        userId,
        meterName,
        locationString,
      });

      await fetchMeters(meterName);
      setShowAddMeterModal(false);
      setNewMeterForm({ meterName: "", locationString: "" });
      setForm((prev) => ({ ...prev, meterName }));
    } catch (error) {
      console.error("Failed to add water meter:", error);
      window.alert(error?.response?.data?.message || "Failed to add meter.");
    } finally {
      setSubmittingMeter(false);
    }
  };

  //Fetching daily water usage data for selected meter
  const fetchDailyUsage = async () => {
    try {
      const meterName = selectedMeter?.meterName || selectedMeter?.name;

      if (!isUserReady || !meterName) {
        return;
      }
      const response = await usageAPI.getDailyUsage(userId, meterName);
      setDailyUsage(response?.data?.usage || 0);
    } catch (error) {
      console.error("Failed to fetch water usage:", error);
    }
  };

  //Fetching weekly water usage
  const fetchWeeklyUsage = async () => {
    try {
      const meterName = selectedMeter?.meterName || selectedMeter?.name;

      if (!isUserReady || !meterName) {
        return;
      }

      const week = selectedWeek;
      const month = selectedWeekMonth;
      const year = selectedWeekYear;

      const response = await usageAPI.getWeeklyUsage(
        userId,
        meterName,
        week,
        month,
        year,
      );
      const weeklyReadings = response?.data?.readings || [];

      setWeeklyUsage(response?.data?.usage || 0);
      setWeeklyChartData(buildWeeklyChartData(weeklyReadings)); //Chart data for the week

      const weekStart = new Date(year, month - 1, (week - 1) * 7 + 1);
      const lastDayInMonth = new Date(year, month, 0).getDate();
      const weekEnd = new Date(
        year,
        month - 1,
        Math.min(week * 7, lastDayInMonth),
      );

      const formatRangeDate = (date) =>
        `${String(date.getDate()).padStart(2, "0")} ${date.toLocaleString(
          "en-US",
          {
            month: "short",
          },
        )}`;

      setWeeklyDateRangeLabel(
        `${formatRangeDate(weekStart)}-${formatRangeDate(weekEnd)} ${year}`,
      );
    } catch (error) {
      console.error("Failed to fetch water usage:", error);
    }
  };

  //Fetching monthly water usage
  const fetchMonthlyUsage = async () => {
    try {
      const meterName = selectedMeter?.meterName || selectedMeter?.name;

      if (!isUserReady || !meterName) {
        return;
      }
      const now = new Date();
      const month = now.getMonth() + 1;
      const year = now.getFullYear();

      console.log("Fetching monthly usage for:", {
        userId,
        meterName,
        month,
        year,
      });
      const response = await usageAPI.getMonthlyUsage(
        userId,
        meterName,
        month,
        year,
      );

      console.log("Monthly usage response:", response.data);
      const usageData = response?.data || {};
      const resolvedMonth = Number(usageData.month || month);
      const resolvedYear = Number(usageData.year || year);

      setMonthlyUsage(usageData.usage || 0);
      setMonthlyUsageMonth(
        new Date(resolvedYear, resolvedMonth - 1, 1).toLocaleString("en-US", {
          month: "long",
        }),
      );
    } catch (error) {
      console.error("Failed to fetch water usage:", error);
    }
  };

  //Getting wter usage limit
  const fetchDailyUsageLimit = async () => {
    try {
      const meterName = selectedMeter?.meterName || selectedMeter?.name;
      if (!isUserReady || !meterName) {
        return;
      }
      const response = await usageAPI.getDailyUsageLimit(userId, meterName);
      const limitData = response?.data || {};
      setDailyUsageLimit(limitData.limit || null);
    } catch (error) {
      console.error("Failed to fetch daily usage limit:", error);
    }
  };

  useEffect(() => {
    if (isUserReady) {
      fetchMeters();
    }
  }, [isUserReady, userId]);

  useEffect(() => {
    if (selectedMeter?.meterName) {
      setForm((prev) => ({
        ...prev,
        meterName: selectedMeter.meterName,
      }));
    }
  }, [selectedMeter]);

  useEffect(() => {
    if (!isUserReady) {
      return;
    }

    fetchDailyUsage();
    fetchWeeklyUsage();
    fetchMonthlyUsage();
    fetchMeterReadings();
    fetchDailyUsageLimit();
  }, [
    isUserReady,
    userId,
    selectedMeter,
    selectedWeek,
    selectedWeekMonth,
    selectedWeekYear,
  ]);

  return (
    <div className="min-h-screen bg-[#F1F2FC] px-10 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-7">
        <div>
          <h1 className="text-[22px]  font-bold text-[#1C1C1C] tracking-tight leading-tight">
            Water Usage
          </h1>
          <p className="text-sm text-[#1C1C1C] opacity-50 mt-2 max-w-lg leading-relaxed">
            A meticulous record of hydrological activity.
          </p>
        </div>

        {/* Meter selection and add reading button */}
        <div className="flex items-center gap-3 z-40">
          {/* Meter Dropdown */}
          <div className="relative">
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-2 bg-white border border-[#E6FAFF] text-[#1C1C1C] text-sm font-medium px-5 py-2.5 rounded-xl hover:border-[#2695EB] transition-colors duration-200"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path
                  d="M3.5 5L7 8.5L10.5 5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              {selectedMeter?.meterName || "Select Meter"}
            </button>
            {dropdownOpen && (
              <div className="absolute top-full left-0 mt-2 w-56 bg-white border border-[#E6FAFF] rounded-xl shadow-lg z-50">
                {waterMeters.length > 0 ? (
                  <>
                    {waterMeters.map((meter) => (
                      <button
                        key={meter._id || meter.id || meter.meterName}
                        onClick={() => {
                          setSelectedMeter(meter);
                          setDropdownOpen(false);
                        }}
                        className={`w-full text-left px-5 py-3 hover:bg-[#F0EBE8] transition-colors ${
                          (selectedMeter?._id || selectedMeter?.id) ===
                          (meter._id || meter.id)
                            ? "bg-[#E6FAFF] text-[#00377F] font-medium"
                            : "text-[#1C1C1C]"
                        }`}
                      >
                        {meter.meterName}
                      </button>
                    ))}

                    <div className="border-t border-[#E6FAFF] p-2 \">
                      <button
                        onClick={() => {
                          setDropdownOpen(false);
                          setShowAddMeterModal(true);
                        }}
                        className="w-full text-left px-3 py-2 rounded-lg bg-[#E6FAFF] hover:bg-[#D4F2FF] text-[#00377F] text-sm font-medium transition-colors"
                      >
                        + New water meter
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="p-2 ">
                    <div className="px-3 py-2 text-sm text-[#1C1C1C] opacity-50">
                      No meters available
                    </div>
                    <button
                      onClick={() => {
                        setDropdownOpen(false);
                        setShowAddMeterModal(true);
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg bg-[#E6FAFF] hover:bg-[#D4F2FF] text-[#00377F] text-sm font-medium transition-colors"
                    >
                      + New water meter
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Add Reading Button */}
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 bg-[#00377F] hover:bg-[#2695EB] text-white text-sm font-medium px-5 py-2.5 rounded-xl transition-colors duration-200"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path
                d="M7 1v12M1 7h12"
                stroke="white"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
            Add reading
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-3 gap-5 mb-7">
        {/* Monthly */}
        <div className="bg-[#00377F] rounded-2xl p-6 text-white relative overflow-hidden">
          <p className="text-lg uppercase tracking-widest text-[#E6FAFF] opacity-80 mb-2">
            Monthly usage
          </p>
          <p className="text-5xl font-semibold tracking-tight">
            {monthlyUsage}
          </p>
          <p className="text-sm text-[#E6FAFF] opacity-70 mt-1">
            Units in {monthlyUsageMonth || currentMonthName}
          </p>
          <div className="mt-4 flex items-center gap-1.5">
            <span className="text-xs bg-white/10 text-[#E6FAFF] px-2 py-0.5 rounded-full">
              ▲ 12% vs Feb
            </span>
          </div>
        </div>

        {/* Weekly */}
        <div className="bg-[#2695EB] rounded-2xl p-6 text-white relative overflow-hidden">
          <p className="text-lg uppercase tracking-widest text-white opacity-80 mb-2">
            Weekly usage
          </p>
          <p className="text-5xl font-semibold tracking-tight">{weeklyUsage}</p>
          <p className="text-sm text-white opacity-70 mt-1">Units this week</p>
          <div className="mt-4 flex items-center gap-1.5">
            <span className="text-xs bg-white/20 text-white px-2 py-0.5 rounded-full">
              ▼ 8% vs last week
            </span>
          </div>
        </div>

        {/* Daily */}
        <div className="bg-white rounded-2xl p-6 relative overflow-hidden border border-[#E6FAFF]">
          <p className="text-lg uppercase tracking-widest text-[#2695EB] mb-2">
            Today's usage
          </p>
          <p className="text-5xl font-semibold text-[#1C1C1C] tracking-tight">
            {dailyUsage}
          </p>
          <p className="text-sm text-[#00377F] opacity-60 mt-1">Units today</p>
          <div className="mt-4">
            <div className="flex justify-between text-xs text-[#1C1C1C] opacity-50 mb-1">
              <span>Daily limit</span>
              <span>
                {dailyUsage} / {dailyUsageLimit || 100} Units
              </span>
            </div>
            <div className="w-full bg-[#E6FAFF] rounded-full h-1.5">
              <div
                className={`h-1.5 rounded-full transition-colors duration-300 ${
                  dailyUsage > (dailyUsageLimit || 100)
                    ? "bg-[#E24B4A]"
                    : "bg-[#2695EB]"
                }`}
                style={{
                  width: `${Math.min((dailyUsage / (dailyUsageLimit || 100)) * 100, 100)}%`,
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="grid grid-cols-2 xs:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-5 mb-7 items-stretch">
        <div className="bg-white rounded-2xl p-6 border border-[#E6FAFF] xl:col-span-3 h-full">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-base font-semibold text-[#1C1C1C]">
                Daily usage - this week
              </h2>
              <p className="text-xs text-[#2695EB] mt-0.5">
                Units per day · {weeklyDateRangeLabel || "Current week"}
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs text-[#1C1C1C] opacity-50">
              <span className="inline-block w-3 h-3 rounded-sm bg-[#2695EB]"></span>
              Usage
              <span className="inline-block w-3 h-0.5 bg-[#00377F] ml-2"></span>
              Avg
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart
              data={weeklyChartData}
              barSize={32}
              margin={{ top: 4, right: 8, left: -16, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#E6FAFF"
                vertical={false}
              />
              <XAxis
                dataKey="day"
                tick={{ fontSize: 12, fill: "#1C1C1C", opacity: 0.5 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "#1C1C1C", opacity: 0.4 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                content={<CustomTooltip />}
                cursor={{ fill: "#E6FAFF", radius: 6 }}
              />
              <ReferenceLine
                y={Number(averageWeeklyUsage.toFixed(2))}
                stroke="#00377F"
                strokeDasharray="4 4"
                strokeWidth={1.5}
                opacity={0.4}
              />
              <Bar dataKey="usage" fill="#2695EB" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-[#E6FAFF] h-full flex flex-col">
          <div className="mb-4">
            <h3 className="text-base font-semibold text-[#1C1C1C]">
              Select week
            </h3>
            <p className="text-xs text-[#2695EB] mt-0.5">
              {new Date(
                selectedWeekYear,
                selectedWeekMonth - 1,
                1,
              ).toLocaleString("en-US", {
                month: "long",
              })}{" "}
              {selectedWeekYear}
            </p>
          </div>

          {/*week Button list */}
          <div className="grid grid-cols-1 gap-2 mt-auto">
            {Array.from(
              { length: availableWeeks },
              (_, index) => index + 1,
            ).map((weekNumber) => (
              <button
                key={weekNumber}
                type="button"
                onClick={() => setSelectedWeek(weekNumber)}
                className={`px-3 py-2 rounded-xl text-sm font-medium border transition-colors ${
                  selectedWeek === weekNumber
                    ? "bg-[#00377F] text-white border-[#00377F]"
                    : "bg-gray-100 text-[#1C1C1C] border-[#F0EBE8] hover:scale-103 hover:border-[#E6FAFF] hover:bg-[#F1F2FC] transition-transform duration-500"
                }`}
              >
                Week {weekNumber}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Readings */}
      <div className="bg-white rounded-2xl border border-[#E6FAFF] overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E6FAFF]">
          <h2 className="text-base font-semibold text-[#1C1C1C]">
            Recent meter readings
          </h2>
          <button
            onClick={() => {
              const meterName = selectedMeter?.meterName || "";
              const query = meterName
                ? `?meterName=${encodeURIComponent(meterName)}`
                : "";
              navigate(`/user/all-readings${query}`);
            }}
            className="text-xs text-[#2695EB] hover:text-[#00377F] font-medium transition-colors"
          >
            View all →
          </button>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-[#00377F]">
              <th className="text-left text-xs font-semibold text-[#E6FAFF] uppercase tracking-widest px-6 py-3.5">
                Date
              </th>
              <th className="text-left text-xs font-semibold text-[#E6FAFF] uppercase tracking-widest px-4 py-3.5">
                Reading (m³)
              </th>
              <th className="text-left text-xs font-semibold text-[#E6FAFF] uppercase tracking-widest px-4 py-3.5">
                Usage (L)
              </th>
              <th className="text-left text-xs font-semibold text-[#E6FAFF] uppercase tracking-widest px-4 py-3.5">
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {meterReadings.length > 0 ? (
              meterReadings.slice(0, 5).map((r, i, arr) => {
                const currentReading = Number(r.reading || 0);
                const nextOlderReading = arr[i + 1];
                const usageM3 = nextOlderReading
                  ? Math.max(
                      currentReading - Number(nextOlderReading.reading || 0),
                      0,
                    )
                  : null;
                const usageLiters =
                  usageM3 != null ? Math.round(usageM3 * 1000) : null;
                const status = getUsageStatus(usageLiters ?? currentReading);
                return (
                  <tr
                    key={r._id || i}
                    className={`border-t border-[#E6FAFF] hover:bg-[#E6FAFF] transition-colors duration-150 ${
                      i % 2 === 0 ? "bg-white" : "bg-gray-100"
                    }`}
                  >
                    <td className="px-6 py-4 text-[#1C1C1C] font-medium whitespace-nowrap">
                      {formatReadingDate(r.timeStamp)}
                    </td>
                    <td className="px-4 py-4 font-mono text-[#00377F] font-semibold">
                      {Number.isFinite(currentReading)
                        ? currentReading.toFixed(1)
                        : "0.0"}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <span className="text-[#1C1C1C] font-medium">
                          {usageLiters != null
                            ? usageLiters.toLocaleString()
                            : "-"}
                        </span>
                        {usageLiters != null && (
                          <span className="text-xs text-[#2695EB] opacity-70">
                            L
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={`text-xs font-semibold px-3 py-1 rounded-full ${statusStyles[status]}`}
                      >
                        {status}
                      </span>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr className="border-t border-[#E6FAFF]">
                <td colSpan="4" className="px-6 py-10 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <svg
                      width="32"
                      height="32"
                      viewBox="0 0 32 32"
                      fill="none"
                      className="opacity-20"
                    >
                      <circle
                        cx="16"
                        cy="16"
                        r="14"
                        stroke="#00377F"
                        strokeWidth="2"
                      />
                      <path
                        d="M16 10v6M16 20h.01"
                        stroke="#00377F"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                    </svg>
                    <span className="text-[#1C1C1C] opacity-40 text-sm">
                      {isUserReady
                        ? "No meter readings available"
                        : "Loading user account..."}
                    </span>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add meter modal */}
      {showAddMeterModal &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-start justify-center pt-40 bg-[#1C1C1C]/55 "
            onClick={(e) =>
              e.target === e.currentTarget && setShowAddMeterModal(false)
            }
          >
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl mx-4 overflow-hidden">
              <div className="bg-[#00377F] px-6 py-5 flex items-center justify-between">
                <div>
                  <h1 className="text-white font-semibold text-xl">
                    Add new water meter
                  </h1>
                  <p className="text-[#E6FAFF] text-sm opacity-70 mt-0.5">
                    Create a meter by name and location
                  </p>
                </div>
                <button
                  onClick={() => setShowAddMeterModal(false)}
                  className="text-white opacity-60 hover:opacity-100 transition-opacity text-xl leading-none"
                >
                  ×
                </button>
              </div>

              <form
                onSubmit={handleAddMeterSubmit}
                className="px-6 py-5 space-y-4"
              >
                <div>
                  <label className="block text-xs font-medium text-[#00377F] uppercase tracking-wide mb-1.5">
                    Meter name
                  </label>
                  <input
                    type="text"
                    value={newMeterForm.meterName}
                    onChange={(e) =>
                      setNewMeterForm((prev) => ({
                        ...prev,
                        meterName: e.target.value,
                      }))
                    }
                    placeholder="e.g. Main Line Meter"
                    required
                    className="w-full border border-[#E6FAFF] rounded-xl px-4 py-2.5 text-[#1C1C1C] text-sm focus:outline-none focus:border-[#2695EB] focus:ring-2 focus:ring-[#E6FAFF] transition bg-gray-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#00377F] uppercase tracking-wide mb-1.5">
                    Location
                  </label>
                  <input
                    type="text"
                    value={newMeterForm.locationString}
                    onChange={(e) =>
                      setNewMeterForm((prev) => ({
                        ...prev,
                        locationString: e.target.value,
                      }))
                    }
                    placeholder="e.g. Colombo 05"
                    required
                    className="w-full border border-[#E6FAFF] rounded-xl px-4 py-2.5 text-[#1C1C1C] text-sm focus:outline-none focus:border-[#2695EB] focus:ring-2 focus:ring-[#E6FAFF] transition bg-gray-100"
                  />
                </div>

                <div className="flex gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowAddMeterModal(false)}
                    className="flex-1 border border-[#E6FAFF] text-[#1C1C1C] text-sm font-medium py-2.5 rounded-xl hover:bg-[#F0EBE8] transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submittingMeter}
                    className="flex-1 bg-[#00377F] hover:bg-[#2695EB] text-white text-sm font-medium py-2.5 rounded-xl transition-colors disabled:opacity-60"
                  >
                    {submittingMeter ? "Saving..." : "Save meter"}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body,
        )}

      {/*Add reading modal */}
      {showModal &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-start justify-center pt-40 bg-[#1C1C1C]/55"
            onClick={(e) => e.target === e.currentTarget && setShowModal(false)}
          >
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl mx-4 overflow-hidden">
              {/* Modal Header */}
              <div className="bg-[#00377F] px-6 py-5 flex items-center justify-between">
                <div>
                  <h1 className="text-white font-semibold text-xl">
                    Add meter reading
                  </h1>
                  <p className="text-[#E6FAFF] text-sm opacity-70 mt-0.5">
                    {form.meterName ||
                      selectedMeter?.meterName ||
                      "Meter #4821-A"}
                  </p>
                </div>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-white opacity-60 hover:opacity-100 transition-opacity text-xl leading-none"
                >
                  ×
                </button>
              </div>

              {/* Modal Body */}
              <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#00377F] uppercase tracking-wide mb-1.5">
                    Meter name
                  </label>
                  <select
                    value={form.meterName}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        meterName: e.target.value,
                        reading: "",
                      })
                    }
                    required
                    className="w-full border border-[#E6FAFF] rounded-xl px-4 py-2.5 text-[#1C1C1C] text-sm focus:outline-none focus:border-[#2695EB] focus:ring-2 focus:ring-[#E6FAFF] transition bg-gray-100"
                  >
                    <option value="">Select meter</option>
                    {waterMeters.map((meter) => (
                      <option
                        key={meter._id || meter.id || meter.meterName}
                        value={meter.meterName}
                      >
                        {meter.meterName}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#00377F] uppercase tracking-wide mb-1.5">
                    Meter reading (m³)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min={nextMinReading}
                    placeholder="e.g. 3920.0"
                    value={form.reading}
                    onChange={(e) =>
                      setForm({ ...form, reading: e.target.value })
                    }
                    required
                    className="w-full border border-[#E6FAFF] rounded-xl px-4 py-2.5 text-[#1C1C1C] text-sm focus:outline-none focus:border-[#2695EB] focus:ring-2 focus:ring-[#E6FAFF] transition bg-gray-100"
                  />
                  <p className="text-xs text-[#2695EB] mt-1 opacity-70">
                    {lastReadingForActiveMeter
                      ? `Must be greater than ${currentMinReading.toFixed(1)} m³`
                      : "Enter a value greater than the previous reading"}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#00377F] uppercase tracking-wide mb-1.5">
                      Date
                    </label>
                    <input
                      type="date"
                      value={form.date}
                      onChange={(e) =>
                        setForm({ ...form, date: e.target.value })
                      }
                      required
                      className="w-full border border-[#E6FAFF] rounded-xl px-4 py-2.5 text-[#1C1C1C] text-sm focus:outline-none focus:border-[#2695EB] focus:ring-2 focus:ring-[#E6FAFF] transition bg-gray-100"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#00377F] uppercase tracking-wide mb-1.5">
                      Time
                    </label>
                    <input
                      type="time"
                      value={form.time}
                      onChange={(e) =>
                        setForm({ ...form, time: e.target.value })
                      }
                      required
                      className="w-full border border-[#E6FAFF] rounded-xl px-4 py-2.5 text-[#1C1C1C] text-sm focus:outline-none focus:border-[#2695EB] focus:ring-2 focus:ring-[#E6FAFF] transition bg-gray-100"
                    />
                  </div>
                </div>

                {/* Calculated usage preview */}
                {form.reading &&
                  Number(form.reading) > Number(currentMinReading || 0) && (
                    <div className="bg-[#E6FAFF] border border-[#2695EB]/20 rounded-xl px-4 py-3 flex justify-between items-center">
                      <div>
                        <p className="text-xs text-[#00377F] opacity-60">
                          Calculated usage
                        </p>
                        <p className="text-lg font-semibold text-[#00377F]">
                          {Math.round(
                            (Number(form.reading) -
                              Number(currentMinReading || 0)) *
                              1000,
                          )}{" "}
                          L
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-[#00377F] opacity-60">
                          Change
                        </p>
                        <p className="text-sm font-medium text-[#2695EB]">
                          +
                          {(
                            Number(form.reading) -
                            Number(currentMinReading || 0)
                          ).toFixed(1)}{" "}
                          m³
                        </p>
                      </div>
                    </div>
                  )}

                <div className="flex gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="flex-1 border border-[#E6FAFF] text-[#1C1C1C] text-sm font-medium py-2.5 rounded-xl hover:bg-[#F0EBE8] transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className={`flex-1 text-sm font-medium py-2.5 rounded-xl transition-all duration-200 ${
                      submitted
                        ? "bg-[#2695EB] text-white"
                        : "bg-[#00377F] hover:bg-[#2695EB] text-white"
                    }`}
                  >
                    {submitted ? "Saved!" : "Save reading"}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
};

export default UsageScreen;
