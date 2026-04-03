import { useEffect, useMemo, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  Cell,
} from "recharts";
import { useSearchParams } from "react-router-dom";
import WaterUsageHeatmap from "../../../components/HeatMap.jsx";
import { userAPI } from "../../../services/api";
import { useAuth } from "../../../hooks/useAuth";

const resolveUserId = (candidate) => {
  if (!candidate) return "";
  if (typeof candidate === "string") return candidate;
  if (typeof candidate === "object") {
    return (
      candidate._id || candidate.id || candidate.userId || candidate.value || ""
    );
  }
  return String(candidate);
};

const resolveIdentityId = (candidate) => {
  if (!candidate) return "";
  if (typeof candidate === "string") return candidate;
  if (typeof candidate === "object") {
    return candidate._id || candidate.id || "";
  }
  return String(candidate);
};

const buildEmptyHourlyUsageData = () =>
  Array.from({ length: 24 }, (_, hour) => ({
    hour: `${String(hour).padStart(2, "0")}:00`,
    usage: 0,
  }));

const buildDailyUsageArray = (
  readings,
  year,
  month,
  previousReading = null,
) => {
  const daysInMonth = new Date(year, month, 0).getDate();
  const usageByDay = Array(daysInMonth).fill(null);

  if (!Array.isArray(readings) || readings.length === 0) {
    return usageByDay;
  }

  const groupedByDay = readings.reduce((acc, reading) => {
    const timestamp = new Date(reading?.timeStamp);
    if (Number.isNaN(timestamp.getTime())) {
      return acc;
    }

    if (
      timestamp.getFullYear() !== year ||
      timestamp.getMonth() + 1 !== month
    ) {
      return acc;
    }

    const day = timestamp.getDate();
    if (!acc[day]) {
      acc[day] = [];
    }

    acc[day].push(reading);
    return acc;
  }, {});

  let previousDayLastReading = Number(previousReading?.reading);
  if (!Number.isFinite(previousDayLastReading)) {
    previousDayLastReading = null;
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const dayReadings = groupedByDay[day] || [];

    if (dayReadings.length === 0) {
      continue;
    }

    const sortedReadings = [...dayReadings].sort(
      (a, b) => new Date(a.timeStamp) - new Date(b.timeStamp),
    );

    const currentDayLastReading = Number(
      sortedReadings[sortedReadings.length - 1]?.reading,
    );

    if (!Number.isFinite(currentDayLastReading)) {
      continue;
    }

    const usage = Number.isFinite(previousDayLastReading)
      ? Math.max(currentDayLastReading - previousDayLastReading, 0)
      : 0;

    usageByDay[day - 1] = Number(usage.toFixed(2));
    previousDayLastReading = currentDayLastReading;
  }

  return usageByDay;
};

//Calendar card colors logic
function getIntensityClass(val, dailyLimit) {
  if (val === null) {
    return { bg: "bg-[#F3F7FF]", text: "text-[#00377F]/35" };
  }
  if (Number.isFinite(dailyLimit) && val > dailyLimit) {
    return { bg: "bg-[#DC2626]", text: "text-white" };
  }
  if (val < 80) return { bg: "bg-[#E6FAFF]", text: "text-[#00377F]" };
  if (val < 130) return { bg: "bg-[#2695EB]/30", text: "text-[#00377F]" };
  if (val < 180) return { bg: "bg-[#2695EB]", text: "text-white" };
  if (val < 250) return { bg: "bg-[#00377F]", text: "text-white" };
  return { bg: "bg-[#1C1C1C]", text: "text-white" };
}

//Usage by hour
const buildHourlyUsageData = (
  readings,
  year,
  month,
  previousReading = null,
) => {
  if (!Array.isArray(readings) || readings.length === 0) {
    return buildEmptyHourlyUsageData();
  }

  const normalizedReadings = readings
    .map((reading) => ({
      timestamp: new Date(reading?.timeStamp),
      value: Number(reading?.reading),
    }))
    .filter(
      (reading) =>
        !Number.isNaN(reading.timestamp.getTime()) &&
        Number.isFinite(reading.value),
    )
    .sort((a, b) => a.timestamp - b.timestamp);

  const previousSeed = previousReading
    ? {
        timestamp: new Date(previousReading?.timeStamp),
        value: Number(previousReading?.reading),
      }
    : null;

  const timeline = [
    ...(previousSeed &&
    !Number.isNaN(previousSeed.timestamp.getTime()) &&
    Number.isFinite(previousSeed.value)
      ? [previousSeed]
      : []),
    ...normalizedReadings,
  ].sort((a, b) => a.timestamp - b.timestamp);

  const usageByHour = Array(24).fill(0);

  for (let i = 1; i < timeline.length; i += 1) {
    const previous = timeline[i - 1];
    const current = timeline[i];

    if (
      current.timestamp.getFullYear() !== year ||
      current.timestamp.getMonth() + 1 !== month
    ) {
      continue;
    }

    const increment = Math.max(current.value - previous.value, 0);
    const hour = current.timestamp.getHours();
    usageByHour[hour] += increment;
  }

  return usageByHour.map((usage, hour) => ({
    hour: `${String(hour).padStart(2, "0")}:00`,
    usage: Number(usage.toFixed(2)),
  }));
};

//Floating icon in bar chart
const CustomBarTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#00377F] text-white text-xs px-3 py-2 rounded-lg">
        <p className="font-medium">{label}</p>
        <p>{payload[0].value} L</p>
      </div>
    );
  }
  return null;
};

export default function UsagePatternScreen() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const [showMap, setShowMap] = useState(false);

  const now = useMemo(() => new Date(), []);
  const queryMonth = Number(searchParams.get("month"));
  const queryYear = Number(searchParams.get("year"));
  const queryMeterName = (searchParams.get("meterName") || "").trim();
  const [selectedMonth, setSelectedMonth] = useState(
    Number.isInteger(queryMonth) && queryMonth >= 1 && queryMonth <= 12
      ? queryMonth
      : now.getMonth() + 1,
  );
  const [selectedYear, setSelectedYear] = useState(
    Number.isInteger(queryYear) && queryYear >= 1970
      ? queryYear
      : now.getFullYear(),
  );

  //Month controls
  const changeToPreviousMonth = () => {
    setSelectedMonth((prevMonth) => {
      if (prevMonth === 1) {
        setSelectedYear((prevYear) => prevYear - 1);
        return 12;
      }
      return prevMonth - 1;
    });
  };

  const changeToNextMonth = () => {
    setSelectedMonth((prevMonth) => {
      if (prevMonth === 12) {
        setSelectedYear((prevYear) => prevYear + 1);
        return 1;
      }
      return prevMonth + 1;
    });
  };

  const monthLabel = new Date(
    selectedYear,
    selectedMonth - 1,
    1,
  ).toLocaleString("en-US", {
    month: "long",
    year: "numeric",
  });

  const daysInMonth = new Date(selectedYear, selectedMonth, 0).getDate();
  const firstDayWeekday = new Date(selectedYear, selectedMonth - 1, 1).getDay();

  const [dailyUsage, setDailyUsage] = useState(Array(daysInMonth).fill(null));
  const [dailyUsageLimit, setDailyUsageLimit] = useState(null);
  const [heatmapPoints, setHeatmapPoints] = useState([]);
  const [currentMonthUsage, setCurrentMonthUsage] = useState(0);
  const [previousMonthUsage, setPreviousMonthUsage] = useState(0);
  const [hourlyData, setHourlyData] = useState(buildEmptyHourlyUsageData());
  const [activeMeterId, setActiveMeterId] = useState(null);
  const [activeMeterName, setActiveMeterName] = useState("");
  const [showLimitEditor, setShowLimitEditor] = useState(false);
  const [limitInput, setLimitInput] = useState("");
  const [isSavingLimit, setIsSavingLimit] = useState(false);
  const [limitActionMessage, setLimitActionMessage] = useState("");

  const userId = resolveUserId(user);

  const getPreviousMonthAndYear = (month, year) => {
    if (month === 1) {
      return { month: 12, year: year - 1 };
    }

    return { month: month - 1, year };
  };

  //Saving usage limit
  const handleSaveUsageLimit = async () => {
    if (!userId || !activeMeterId) {
      setLimitActionMessage(
        "Meter details are not available to update the limit.",
      );
      return;
    }

    const parsedLimit = Number(limitInput);
    if (!Number.isFinite(parsedLimit) || parsedLimit <= 0) {
      setLimitActionMessage("Please enter a valid limit greater than 0.");
      return;
    }

    try {
      setIsSavingLimit(true);
      setLimitActionMessage("");

      let updated = false;

      try {
        await userAPI.updateUsageLimit(userId, {
          meterId: activeMeterId,
          limit: parsedLimit,
        });
        updated = true;
      } catch (error) {
        if (error?.response?.status !== 404) {
          throw error;
        }

        await userAPI.addUsageLimit(userId, {
          meterId: activeMeterId,
          limit: parsedLimit,
        });
      }

      setDailyUsageLimit(parsedLimit);
      setShowLimitEditor(false);
      setLimitActionMessage(
        updated ? "Water usage limit updated." : "Water usage limit set.",
      );
    } catch (error) {
      console.error("Failed to save usage limit:", error);
      setLimitActionMessage("Failed to save usage limit. Please try again.");
    } finally {
      setIsSavingLimit(false);
    }
  };

  //Getting monthly records for water meter readings
  useEffect(() => {
    const fetchMonthlyUsageForCalendar = async () => {
      if (!userId) {
        setDailyUsage(Array(daysInMonth).fill(null));
        return;
      }

      try {
        const meterResponse = await userAPI.getWaterMeters(userId);
        const availableMeters = meterResponse?.data?.waterMeters || [];

        let selectedMeter = null;
        if (queryMeterName) {
          selectedMeter = availableMeters.find(
            (meter) =>
              meter?.meterName === queryMeterName ||
              meter?.name === queryMeterName,
          );
        }

        if (!selectedMeter) {
          selectedMeter = availableMeters[0] || null;
        }

        const meterName = selectedMeter?.meterName || selectedMeter?.name || "";
        setActiveMeterId(selectedMeter?._id || selectedMeter?.id || null);
        setActiveMeterName(meterName);

        if (!meterName) {
          setActiveMeterId(null);
          setActiveMeterName("");
          setDailyUsage(Array(daysInMonth).fill(null));
          setHourlyData(buildEmptyHourlyUsageData());
          return;
        }

        const monthlyResponse = await userAPI.getMonthlyUsage(
          userId,
          meterName,
          selectedMonth,
          selectedYear,
        );

        const { month: prevMonth, year: prevYear } = getPreviousMonthAndYear(
          selectedMonth,
          selectedYear,
        );
        const previousMonthlyResponse = await userAPI.getMonthlyUsage(
          userId,
          meterName,
          prevMonth,
          prevYear,
        );

        const limitResponse = await userAPI.getDailyUsageLimit(
          userId,
          meterName,
        );
        const limitValue = Number(limitResponse?.data?.limit);
        setDailyUsageLimit(Number.isFinite(limitValue) ? limitValue : null);

        const currentUsageValue = Number(monthlyResponse?.data?.usage || 0);
        const previousUsageValue = Number(
          previousMonthlyResponse?.data?.usage || 0,
        );

        setCurrentMonthUsage(
          Number.isFinite(currentUsageValue) ? currentUsageValue : 0,
        );
        setPreviousMonthUsage(
          Number.isFinite(previousUsageValue) ? previousUsageValue : 0,
        );

        const monthReadings = monthlyResponse?.data?.readings || [];
        const previousMonthReadings =
          previousMonthlyResponse?.data?.readings || [];
        const previousMonthLastReading = [...previousMonthReadings]
          .filter(
            (reading) => !Number.isNaN(new Date(reading?.timeStamp).getTime()),
          )
          .sort((a, b) => new Date(a.timeStamp) - new Date(b.timeStamp))
          .at(-1);

        setDailyUsage(
          buildDailyUsageArray(
            monthReadings,
            selectedYear,
            selectedMonth,
            previousMonthLastReading,
          ),
        );
        setHourlyData(
          buildHourlyUsageData(
            monthReadings,
            selectedYear,
            selectedMonth,
            previousMonthLastReading,
          ),
        );
      } catch (error) {
        console.error(
          "Failed to fetch monthly usage for usage pattern:",
          error,
        );
        setCurrentMonthUsage(0);
        setPreviousMonthUsage(0);
        setActiveMeterId(null);
        setActiveMeterName("");
        setDailyUsageLimit(null);
        setDailyUsage(Array(daysInMonth).fill(null));
        setHourlyData(buildEmptyHourlyUsageData());
      }
    };

    fetchMonthlyUsageForCalendar();
  }, [daysInMonth, queryMeterName, selectedMonth, selectedYear, userId]);

  //Getting meter reading and locations for the heat map
  useEffect(() => {
    const fetchHeatmapData = async () => {
      try {
        const [readingsResponse, metersResponse] = await Promise.all([
          userAPI.getMeterReadings(),
          userAPI.getAllWaterMeters(),
        ]);

        const allReadings = readingsResponse?.data || [];
        const waterMeters = metersResponse?.data?.waterMeters || [];

        const latestReadingByMeter = allReadings.reduce((acc, reading) => {
          const key = `${resolveIdentityId(reading?.userId)}::${String(reading?.meterName || "").trim()}`;
          if (!key || key.endsWith("::")) {
            return acc;
          }

          const currentTs = new Date(reading?.timeStamp).getTime();
          const existingTs = new Date(acc[key]?.timeStamp).getTime();

          if (!acc[key] || currentTs > existingTs) {
            acc[key] = reading;
          }

          return acc;
        }, {});

        const points = waterMeters
          .map((meter) => {
            const userIdForMeter = resolveIdentityId(meter?.userId);
            const meterName = String(
              meter?.meterName || meter?.name || "",
            ).trim();
            const lat = Number(meter?.location?.lat);
            const lng = Number(meter?.location?.lon ?? meter?.location?.lng);

            const latestReading =
              latestReadingByMeter[`${userIdForMeter}::${meterName}`];

            const rawReading = Number(latestReading?.reading);

            // Use compressed weights so low-usage meters are still visible next to high-usage meters.
            const weight =
              Number.isFinite(rawReading) && rawReading > 0
                ? Math.max(Math.sqrt(rawReading) * 8, 30)
                : 30;

            return {
              lat,
              lng,
              weight,
            };
          })
          .filter(
            (point) =>
              Number.isFinite(point.lat) &&
              Number.isFinite(point.lng) &&
              Number.isFinite(point.weight),
          );

        setHeatmapPoints(points);
      } catch (error) {
        console.error("Failed to fetch heatmap data:", error);
        setHeatmapPoints([]);
      }
    };

    fetchHeatmapData();
  }, []);

  // Build calendar grid: pad start with nulls
  const calendarCells = [...Array(firstDayWeekday).fill(null), ...dailyUsage];
  while (calendarCells.length % 7 !== 0) calendarCells.push(null);

  const weeks = [];
  for (let i = 0; i < calendarCells.length; i += 7) {
    weeks.push(calendarCells.slice(i, i + 7));
  }

  const peakHourData = hourlyData.reduce(
    (peak, item) => (item.usage > peak.usage ? item : peak),
    hourlyData[0] || { hour: "00:00", usage: 0 },
  );
  const peakHourStart = Number(peakHourData?.hour?.split(":")?.[0] || 0);
  const peakHourEnd = (peakHourStart + 1) % 24;
  const peakHourLabel =
    peakHourData.usage > 0
      ? `${String(peakHourStart).padStart(2, "0")}:00 - ${String(peakHourEnd).padStart(2, "0")}:00`
      : "No peak data";
  const hourlyPeakUsage = Math.max(...hourlyData.map((item) => item.usage), 0);

  const Comparison =
    previousMonthUsage > 0
      ? (
          ((currentMonthUsage - previousMonthUsage) / previousMonthUsage) *
          100
        ).toFixed(1)
      : "0.0";
  const isUsageIncreased = Number(Comparison) > 0;
  const previousMonthLabel = new Date(
    selectedMonth === 1 ? selectedYear - 1 : selectedYear,
    selectedMonth === 1 ? 11 : selectedMonth - 2,
    1,
  ).toLocaleString("en-US", {
    month: "short",
    year: "numeric",
  });
  const currentMonthLabel = new Date(
    selectedYear,
    selectedMonth - 1,
    1,
  ).toLocaleString("en-US", {
    month: "short",
    year: "numeric",
  });
  const monthlyUsageLimit =
    Number.isFinite(dailyUsageLimit) && dailyUsageLimit > 0
      ? Number((dailyUsageLimit * daysInMonth).toFixed(2))
      : null;
  const isMonthlyLimitExceeded =
    Number.isFinite(monthlyUsageLimit) && currentMonthUsage > monthlyUsageLimit;

  useEffect(() => {
    if (!showLimitEditor) {
      setLimitInput(
        Number.isFinite(dailyUsageLimit) ? String(dailyUsageLimit) : "",
      );
    }
  }, [dailyUsageLimit, showLimitEditor]);

  return (
    <div className="min-h-screen bg-[#F1F2FC] px-10 py-20 font-sans">
      {/* Page Header */}
      <div className="mb-8">
        <p className="text-xs font-semibold tracking-widest text-[#2695EB] uppercase mb-1">
          Analytical Overview
        </p>
        <h1 className="text-5xl font-semibold text-[#1C1C1C] tracking-tight leading-tight">
          Usage Patterns
        </h1>
        <p className="text-sm text-[#1C1C1C] opacity-50 mt-2 max-w-lg leading-relaxed">
          A meticulous record of hydrological activity. This ledger visualises
          temporal consumption gradients, allowing for precise identification of
          volumetric trends and conservation opportunities.
        </p>
      </div>

      {/* Calendar & Map */}
      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setShowMap(false)}
          className={`text-xs font-medium px-4 py-2 rounded-lg transition-colors ${
            !showMap
              ? "bg-[#00377F] text-white"
              : "bg-white text-[#1C1C1C] border border-[#E6FAFF] hover:bg-[#E6FAFF]"
          }`}
        >
          Monthly intensity
        </button>
        <button
          onClick={() => setShowMap(true)}
          className={`text-xs font-medium px-4 py-2 rounded-lg transition-colors ${
            showMap
              ? "bg-[#00377F] text-white"
              : "bg-white text-[#1C1C1C] border border-[#E6FAFF] hover:bg-[#E6FAFF]"
          }`}
        >
          Geographic heatmap
        </button>
      </div>

      {/*Top section*/}
      <div className="grid grid-cols-3 gap-5 mb-5">
        {/*Calendar heatmap */}
        <div className="col-span-2 bg-white rounded-2xl border border-[#E6FAFF] p-6 shadow-sm">
          {!showMap ? (
            <>
              <div className="flex items-start justify-between mb-5">
                <div>
                  <h2 className="text-lg font-semibold text-[#1C1C1C]">
                    Monthly Intensity
                  </h2>
                  <div className="flex items-center gap-4 mt-2">
                    <button
                      type="button"
                      onClick={changeToPreviousMonth}
                      className="w-6 h-6 rounded-md border border-[#E6FAFF] text-[#00377F] hover:bg-[#E6FAFF] text-sm leading-none"
                      aria-label="Previous month"
                    >
                      ‹
                    </button>
                    <p className="text-sm text-[#1C1C1C] opacity-40">
                      {monthLabel}
                    </p>
                    <button
                      type="button"
                      onClick={changeToNextMonth}
                      className="w-6 h-6 rounded-md border border-[#E6FAFF] text-[#00377F] hover:bg-[#E6FAFF] text-sm leading-none"
                      aria-label="Next month"
                    >
                      ›
                    </button>
                  </div>
                </div>
                {/* Legend */}
                <div className="flex items-center gap-1.5 mt-1">
                  <span className="text-xs text-[#1C1C1C] opacity-40">LOW</span>
                  <div className="w-5 h-4 rounded-sm bg-[#E6FAFF] border border-[#E6FAFF]" />
                  <div className="w-5 h-4 rounded-sm bg-[#2695EB]/30" />
                  <div className="w-5 h-4 rounded-sm bg-[#2695EB]" />
                  <div className="w-5 h-4 rounded-sm bg-[#00377F]" />
                  <div className="w-5 h-4 rounded-sm bg-[#1C1C1C]" />
                  <span className="text-xs text-[#1C1C1C] opacity-40">
                    PEAK
                  </span>
                </div>
              </div>

              {/* Day labels */}
              <div className="grid grid-cols-7 gap-1.5 mb-1">
                {["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"].map((d) => (
                  <div
                    key={d}
                    className="text-center text-[10px] font-medium text-[#1C1C1C] opacity-30 tracking-wide"
                  >
                    {d}
                  </div>
                ))}
              </div>

              {/* Calendar grid */}
              <div className="space-y-1.5">
                {weeks.map((week, wi) => (
                  <div key={wi} className="grid grid-cols-7 gap-1.5">
                    {week.map((val, di) => {
                      const dayNum = wi * 7 + di - firstDayWeekday + 1;
                      const { bg, text } = getIntensityClass(
                        val,
                        dailyUsageLimit,
                      );
                      return (
                        <div
                          key={di}
                          className={`relative h-14 rounded-lg flex flex-col items-start justify-start p-1.5 transition-transform cursor-default ${
                            bg
                          } ${val !== null ? "hover:scale-105" : ""}`}
                          title={val !== null ? `${val} L` : ""}
                        >
                          {val !== null && (
                            <>
                              <span
                                className={`text-[11px] font-semibold leading-none ${text || "text-[#1C1C1C]"}`}
                              >
                                {dayNum}
                              </span>
                              {val >= 0 && (
                                <span
                                  className={`text-[10px] mt-auto leading-none opacity-80 ${text || "text-[#1C1C1C]"}`}
                                >
                                  {val} Units
                                </span>
                              )}
                            </>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </>
          ) : (
            <>
              <h2 className="text-lg font-semibold text-[#1C1C1C] mb-1">
                Geographic Heatmap
              </h2>
              <p className="text-xs text-[#1C1C1C] opacity-40 mb-4">
                Water consumption distribution across Sri Lanka
              </p>
              <WaterUsageHeatmap
                dataPoints={heatmapPoints}
                renderMode="heatmap"
              />
            </>
          )}
        </div>

        {/* RIGHT: Stats sidebar */}
        <div className="col-span-1 flex flex-col gap-4">
          {/* Temporal Comparison card */}
          <div className="bg-[#00377F] rounded-2xl p-5 text-white shadow-sm flex-shrink-0">
            <p className="text-xs uppercase tracking-widest opacity-60 mb-3 font-medium">
              Monthly Comparison
            </p>
            <div className="flex items-end gap-2 mb-1">
              <p className="text-4xl font-semibold tracking-tight">
                {isUsageIncreased ? "+" : ""}
                {Comparison}%
              </p>
              <svg
                className="mb-1.5"
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
              >
                {isUsageIncreased ? (
                  <path d="M10 6L15 12H5L10 6Z" fill="#F97316" />
                ) : (
                  <path d="M10 14L5 8h10L10 14Z" fill="#2695EB" />
                )}
              </svg>
            </div>
            <p className="text-xs opacity-50 mb-5 leading-relaxed">
              {isUsageIncreased
                ? "Consumption increase"
                : "Consumption decrease"}{" "}
              relative to last month
            </p>
            <div className="border-t border-white/10 pt-4 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="opacity-50">{previousMonthLabel}</span>
                <span className="font-semibold">
                  {previousMonthUsage} Units
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="opacity-50">{currentMonthLabel}</span>
                <span className="font-semibold text-[#2695EB]">
                  {currentMonthUsage} Units
                </span>
              </div>
            </div>
          </div>

          {/* Efficiency Status */}
          <div
            className={`bg-white rounded-2xl p-5 border shadow-sm ${
              isMonthlyLimitExceeded ? "border-[#FCA5A5]" : "border-[#E6FAFF]"
            }`}
          >
            <p
              className={`text-xs uppercase tracking-widest font-medium mb-3 ${
                isMonthlyLimitExceeded ? "text-[#B91C1C]" : "text-[#2695EB]"
              }`}
            >
              Usage Limit Status
            </p>
            <div className="flex items-center gap-3">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
                  isMonthlyLimitExceeded ? "bg-[#FEE2E2]" : "bg-[#E6FAFF]"
                }`}
              >
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                  <path
                    d="M9 2C9 2 4 7.5 4 11a5 5 0 0010 0C14 7.5 9 2 9 2Z"
                    fill={isMonthlyLimitExceeded ? "#DC2626" : "#2695EB"}
                  />
                </svg>
              </div>
              <div>
                <p className="text-sm font-semibold text-[#1C1C1C]">
                  {isMonthlyLimitExceeded
                    ? "Warning: Monthly Limit Exceeded"
                    : "Optimal Conservation Mode"}
                </p>
                <p className="text-xs text-[#1C1C1C] opacity-40 mt-0.5">
                  {isMonthlyLimitExceeded
                    ? `Current usage ${currentMonthUsage} Units exceeded limit ${monthlyUsageLimit} Units`
                    : "Within expected range"}
                </p>
                <p className="text-[11px] text-[#1C1C1C] opacity-60 mt-1">
                  {Number.isFinite(dailyUsageLimit)
                    ? `Daily limit: ${dailyUsageLimit} Units${activeMeterName ? ` (${activeMeterName})` : ""}`
                    : "No daily limit configured"}
                </p>
              </div>
            </div>
            <div className="mt-4">
              <button
                type="button"
                onClick={() => {
                  setShowLimitEditor((prev) => !prev);
                  setLimitActionMessage("");
                }}
                className="w-full bg-[#00377F] hover:bg-[#2695EB] text-white text-xs font-medium py-2.5 rounded-xl transition-colors"
              >
                {showLimitEditor ? "Cancel" : "Water Usage Limit Settings"}
              </button>
            </div>

            {showLimitEditor && (
              <div className="mt-3 space-y-2">
                <input
                  type="number"
                  min="0"
                  step="0.1"
                  value={limitInput}
                  onChange={(e) => setLimitInput(e.target.value)}
                  placeholder="Enter daily limit (Units)"
                  className="w-full border border-[#E6FAFF] rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#2695EB]"
                />
                <button
                  type="button"
                  onClick={handleSaveUsageLimit}
                  disabled={isSavingLimit}
                  className="w-full bg-[#1C1C1C] hover:bg-[#00377F] disabled:opacity-60 text-white text-xs font-medium py-2.5 rounded-xl transition-colors"
                >
                  {isSavingLimit ? "Saving..." : "Save Limit"}
                </button>
              </div>
            )}

            {limitActionMessage && (
              <p className="text-xs mt-3 text-[#1C1C1C] opacity-70">
                {limitActionMessage}
              </p>
            )}
          </div>

          {/* Observation */}
          <div className="bg-white rounded-2xl p-5 border border-[#E6FAFF] shadow-sm flex-1">
            <p className="text-xs uppercase tracking-widest text-[#2695EB] font-medium mb-3">
              Observation
            </p>
            <p className="text-xs text-[#1C1C1C] opacity-60 leading-relaxed">
              "Weekend consumption shows a 45% spike compared to weekdays,
              primarily driven by irrigation and household cleaning between{" "}
              <span className="text-[#00377F] font-medium">06:00</span> and{" "}
              <span className="text-[#00377F] font-medium">10:00</span>."
            </p>
            <button className="mt-4 w-full flex items-center justify-center gap-2 bg-[#1C1C1C] hover:bg-[#00377F] text-white text-xs font-medium py-2.5 rounded-xl transition-colors">
              <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                <path
                  d="M2 10h9M6.5 2v6M4 6l2.5 2.5L9 6"
                  stroke="white"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Export Ledger
            </button>
          </div>
        </div>
      </div>

      {/* Usage hour chart */}
      <div className="bg-white rounded-2xl border border-[#E6FAFF] p-6 shadow-sm">
        <div className="flex items-start justify-between mb-5">
          <div>
            <h2 className="text-lg font-semibold text-[#1C1C1C]">
              Hourly Usage Pattern
            </h2>
            <p className="text-xs text-[#1C1C1C] opacity-40 mt-0.5">
              Average Volumetric Flux by Hour
            </p>
          </div>
          <div className="flex items-center gap-2 bg-[#E6FAFF] border border-[#2695EB]/20 rounded-lg px-3 py-1.5">
            <div className="w-2 h-2 rounded-full bg-[#00377F]" />
            <span className="text-xs font-semibold text-[#00377F]">
              Critical window: {peakHourLabel}
            </span>
          </div>
        </div>

        <ResponsiveContainer width="100%" height={200}>
          <BarChart
            data={hourlyData}
            barSize={28}
            margin={{ top: 4, right: 8, left: -20, bottom: 0 }}
          >
            <XAxis
              dataKey="hour"
              tick={{ fontSize: 11, fill: "#1C1C1C", opacity: 0.35 }}
              interval={2}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 10, fill: "#1C1C1C", opacity: 0.3 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              content={<CustomBarTooltip />}
              cursor={{ fill: "#F1F2FC", radius: 6 }}
            />
            <Bar dataKey="usage" radius={[5, 5, 0, 0]}>
              {hourlyData.map((entry, index) => (
                <Cell
                  key={index}
                  fill={
                    entry.usage === hourlyPeakUsage && hourlyPeakUsage > 0
                      ? "#1C1C1C"
                      : entry.usage > 150
                        ? "#00377F"
                        : entry.usage > 80
                          ? "#2695EB"
                          : "#E6FAFF"
                  }
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
