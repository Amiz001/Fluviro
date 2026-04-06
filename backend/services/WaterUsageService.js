import MeterReading from "../models/MeterReading.js";

export const getUsageSummary = async (userId) => {
  const now = new Date();

  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1);

  const userMeters = await MeterReading.distinct("meterName", { userId });

  const meterSummaries = await Promise.all(
    userMeters.map(async (meterName) => {
      const readings = await MeterReading.find({
        userId,
        meterName,
        timeStamp: { $gte: monthStart, $lt: monthEnd },
      }).sort({ timeStamp: 1 });

      const usage =
        readings.length > 1
          ? Math.max(
              Number(readings[readings.length - 1].reading || 0) -
                Number(readings[0].reading || 0),
              0,
            )
          : 0;

      return { meterName, usage, readingCount: readings.length };
    }),
  );

  const totalUsage = meterSummaries.reduce((sum, m) => sum + m.usage, 0);

  const daysElapsed = now.getDate();
  const dailyAverage =
    daysElapsed > 0 ? +(totalUsage / daysElapsed).toFixed(1) : 0;

  const monthlyTrend = await getMonthlyTrend(userId);

  return {
    totalUsage: +totalUsage.toFixed(2),
    dailyAverage,
    meterCount: userMeters.length,
    meterSummaries,
    monthlyTrend,
  };
};

// last 6 months usage for trend chart
const getMonthlyTrend = async (userId) => {
  const now = new Date();
  const trend = [];

  for (let i = 5; i >= 0; i--) {
    const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);

    const readings = await MeterReading.find({
      userId,
      timeStamp: { $gte: start, $lt: end },
    }).sort({ meterName: 1, timeStamp: 1, _id: 1 });

    const readingsByMeter = readings.reduce((acc, reading) => {
      const meterName = String(reading?.meterName || "").trim();
      if (!meterName) {
        return acc;
      }

      if (!acc[meterName]) {
        acc[meterName] = [];
      }

      acc[meterName].push(reading);
      return acc;
    }, {});

    const usage = Object.values(readingsByMeter).reduce(
      (sum, meterReadings) => {
        if (!Array.isArray(meterReadings) || meterReadings.length < 2) {
          return sum;
        }

        const first = Number(meterReadings[0]?.reading || 0);
        const last = Number(
          meterReadings[meterReadings.length - 1]?.reading || 0,
        );

        return sum + Math.max(last - first, 0);
      },
      0,
    );

    trend.push({
      month: start.toLocaleString("default", { month: "short" }),
      year: start.getFullYear(),
      usage: +usage.toFixed(2),
    });
  }

  return trend;
};
