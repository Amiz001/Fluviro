import { useState, useEffect } from "react";
import { userAPI } from "../../../services/api";
import { useAuth } from "../../../hooks/useAuth";
import ExportPDF from "../../../services/ExportPDF";

const resolveUserId = (candidate) => {
  if (!candidate) return "";
  if (typeof candidate === "string") return candidate;
  if (typeof candidate === "object") {
    return (
      candidate._id ||
      candidate.id ||
      candidate.userId ||
      candidate.value ||
      ""
    );
  }
  return String(candidate);
};

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export default function BillCalculationScreen() {
  const { user } = useAuth();
  const userId = resolveUserId(user);

  const [formData, setFormData] = useState({
    month: new Date().getMonth() + 1,
    meterName: "",
  });

  const [waterMeters, setWaterMeters] = useState([]);
  const [waterRates, setWaterRates] = useState([]);
  const [billDetails, setBillDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [calculated, setCalculated] = useState(false);

  useEffect(() => {
    fetchWaterMeters();
    fetchWaterRates();
  }, []);

  const fetchWaterMeters = async () => {
    try {
      const response = await userAPI.getWaterMeters(userId);
      const meters = response?.data?.waterMeters || [];
      setWaterMeters(meters);
      if (meters.length > 0 && !formData.meterName) {
        setFormData((prev) => ({
          ...prev,
          meterName: meters[0].meterName || meters[0].name,
        }));
      }
    } catch (err) {
      console.error("Failed to fetch water meters:", err);
      setError("Failed to load water meters");
    }
  };

  const fetchWaterRates = async () => {
    try {
      const response = await userAPI.getWaterRates();
      setWaterRates(response?.data?.waterRates || []);
    } catch (err) {
      console.error("Failed to fetch water rates:", err);
      setError("Failed to load water rates");
    }
  };

  const handleCalculateBill = async (e) => {
    e.preventDefault();
    if (!formData.meterName || !formData.month) {
      setError("Please select both meter name and month");
      return;
    }
    setLoading(true);
    setError("");
    setCalculated(false);

    try {
      const year = new Date().getFullYear();
      const month = String(formData.month).padStart(2, "0");
      // Send month explicitly to avoid timezone-based month rollback.
      const date = `${year}-${month}`;

      const response = await userAPI.calculateBill(userId, {
        date,
        meterName: formData.meterName,
      });

      if (response.data.waterBill) {
        setBillDetails({
          totalAmount: response.data.waterBill,
          startingUnits: response.data.startingUnits,
          endingUnits: response.data.endingUnits,
          totalUnits: response.data.totalUnits,
          serviceCharge: response.data.serviceCharge,
          meterName: formData.meterName,
          month: formData.month,
        });
      } else if (response.data.ExistingBill) {
        const bill = response.data.ExistingBill;
        setBillDetails({
          totalAmount: bill.amount,
          startingUnits: bill.startingUnits,
          endingUnits: bill.endingUnits,
          totalUnits: bill.totalUnits,
          serviceCharge: bill.serviceCharge,
          meterName: bill.meterName,
          month: bill.month,
        });
      }

      setCalculated(true);
    } catch (err) {
      console.error("Failed to calculate bill:", err);
      setError(err.response?.data?.message || "Failed to calculate water bill");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setBillDetails(null);
    setCalculated(false);
    setError("");
  };

  return (
    <div className="min-h-screen bg-[#F1F2FC] px-10 py-20 font-sans">
      {/* Page Header */}
      <div className="mb-8">
        <p className="text-xs font-semibold tracking-widest text-[#2695EB] uppercase mb-1">
          Water Billing
        </p>
        <h1 className="text-5xl font-semibold text-[#1C1C1C] tracking-tight leading-tight">
          Bill Estimation
        </h1>
        <p className="text-sm text-[#1C1C1C] opacity-50 mt-2 max-w-lg leading-relaxed">
          Compute your monthly water bill by selecting a meter and billing
          period. Charges are calculated using the configured tiered tariff
          structure.
        </p>
      </div>

      {/* ── MAIN GRID ── */}
      <div className="grid grid-cols-3 gap-5 mb-5">
        {/* LEFT col: form + breakdown + rates table */}
        <div className="col-span-2 space-y-4">
          {/* Input form */}
          <div className="bg-white rounded-2xl border border-[#E6FAFF] p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-[#1C1C1C] mb-1">
              Meter &amp; Period
            </h2>
            <p className="text-xs text-[#1C1C1C] opacity-40 mb-5">
              Select your water meter and billing month to compute the charge
            </p>

            <form onSubmit={handleCalculateBill}>
              <div className="grid grid-cols-2 gap-4 mb-5">
                {/* Month */}
                <div>
                  <label className="block text-xs font-semibold text-[#00377F] uppercase tracking-widest mb-2">
                    Billing month
                  </label>
                  <select
                    value={formData.month}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        month: parseInt(e.target.value),
                      }))
                    }
                    className="w-full bg-[#F1F2FC] border border-[#E6FAFF] rounded-xl px-4 py-3 text-sm text-[#1C1C1C] focus:outline-none focus:border-[#2695EB] focus:ring-2 focus:ring-[#E6FAFF] transition"
                  >
                    {MONTHS.map((month, index) => (
                      <option key={index} value={index + 1}>
                        {month}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Meter */}
                <div>
                  <label className="block text-xs font-semibold text-[#00377F] uppercase tracking-widest mb-2">
                    Water meter
                  </label>
                  <select
                    value={formData.meterName}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        meterName: e.target.value,
                      }))
                    }
                    className="w-full bg-[#F1F2FC] border border-[#E6FAFF] rounded-xl px-4 py-3 text-sm text-[#1C1C1C] focus:outline-none focus:border-[#2695EB] focus:ring-2 focus:ring-[#E6FAFF] transition"
                  >
                    <option value="">Choose a meter...</option>
                    {waterMeters.map((meter, index) => (
                      <option
                        key={index}
                        value={meter.meterName || meter.name || ""}
                      >
                        {meter.meterName || meter.name || "Unnamed Meter"}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {error && (
                <div className="bg-[#FEE2E2] border border-[#F09595] text-[#991B1B] px-4 py-3 rounded-xl text-xs mb-4">
                  {error}
                </div>
              )}

              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-[#00377F] hover:bg-[#2695EB] disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold py-3 rounded-xl transition-colors duration-200"
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg
                        className="animate-spin w-4 h-4"
                        viewBox="0 0 24 24"
                        fill="none"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="white"
                          strokeWidth="4"
                        />
                        <path
                          className="opacity-75"
                          fill="white"
                          d="M4 12a8 8 0 018-8v8z"
                        />
                      </svg>
                      Calculating...
                    </span>
                  ) : (
                    "Calculate bill"
                  )}
                </button>
                {calculated && (
                  <button
                    type="button"
                    onClick={handleReset}
                    className="px-5 bg-[#F1F2FC] border border-[#E6FAFF] text-[#1C1C1C] text-sm font-medium py-3 rounded-xl hover:bg-[#E6FAFF] transition-colors"
                  >
                    Reset
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Bill breakdown — shown after calculation */}
          {calculated && billDetails && (
            <div className="bg-white rounded-2xl border border-[#E6FAFF] p-6 shadow-sm">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-lg font-semibold text-[#1C1C1C]">
                    Charge Breakdown
                  </h2>
                  <p className="text-xs text-[#1C1C1C] opacity-40 mt-0.5">
                    {billDetails.meterName} ·{" "}
                    {new Date(
                      new Date().getFullYear(),
                      billDetails.month - 1,
                    ).toLocaleString("en-US", {
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                </div>
                <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-[#E6FAFF] text-[#00377F]">
                  {billDetails.totalUnits?.toFixed(2)} m³ consumed
                </span>
              </div>

              {/* Four stat tiles */}
              <div className="grid grid-cols-4 gap-3 mb-4">
                {[
                  {
                    label: "Starting units",
                    value: billDetails.startingUnits?.toFixed(2) ?? "—",
                    unit: "m³",
                  },
                  {
                    label: "Ending units",
                    value: billDetails.endingUnits?.toFixed(2) ?? "—",
                    unit: "m³",
                  },
                  {
                    label: "Total used",
                    value: billDetails.totalUnits?.toFixed(2) ?? "—",
                    unit: "m³",
                  },
                  {
                    label: "Service charge",
                    value:
                      billDetails.serviceCharge !== undefined
                        ? `Rs. ${billDetails.serviceCharge.toFixed(2)}`
                        : "—",
                    unit: "fixed",
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="bg-[#F1F2FC] rounded-xl px-4 py-3 border border-[#E6FAFF]"
                  >
                    <p className="text-xs text-[#2695EB] uppercase tracking-widest mb-1">
                      {item.label}
                    </p>
                    <p className="text-lg font-semibold text-[#1C1C1C]">
                      {item.value}
                    </p>
                    <p className="text-xs text-[#1C1C1C] opacity-30 mt-0.5">
                      {item.unit}
                    </p>
                  </div>
                ))}
              </div>

              {/* Total row */}
              <div className="flex items-center justify-between px-5 py-4 rounded-xl bg-[#00377F]">
                <span className="text-sm font-semibold text-white">
                  Total due
                </span>
                <span className="text-2xl font-semibold text-white">
                  Rs. {billDetails.totalAmount.toFixed(2)}
                </span>
              </div>

              <button
                className="mt-3 w-full flex items-center justify-center gap-2 border border-[#E6FAFF] text-[#00377F] text-xs font-semibold py-2.5 rounded-xl hover:bg-[#E6FAFF] transition-colors"
                onClick={() => ExportPDF.generatePDF(billDetails, waterRates)}
              >
                <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                  <path
                    d="M2 10h9M6.5 2v6M4 6l2.5 2.5L9 6"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                Export bill summary
              </button>
            </div>
          )}

          {/* Tariff schedule table */}
          {waterRates.length > 0 && (
            <div className="bg-white rounded-2xl border border-[#E6FAFF] overflow-hidden shadow-sm">
              <div className="px-6 py-4 border-b border-[#E6FAFF]">
                <h2 className="text-lg font-semibold text-[#1C1C1C]">
                  Tariff Schedule
                </h2>
                <p className="text-xs text-[#1C1C1C] opacity-40 mt-0.5">
                  Current configured water rates
                </p>
              </div>
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-[#00377F]">
                    {[
                      "Units range (m³)",
                      "Rate (Rs/m³)",
                      "Service charge (Rs)",
                    ].map((h) => (
                      <th
                        key={h}
                        className="text-left text-xs font-semibold text-[#E6FAFF] uppercase tracking-widest px-6 py-3.5"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {waterRates.map((rate, i) => {
                    const isActive =
                      calculated &&
                      billDetails?.totalUnits !== undefined &&
                      billDetails.totalUnits > parseFloat(rate.minUnit) &&
                      billDetails.totalUnits <= parseFloat(rate.maxUnit);

                    return (
                      <tr
                        key={i}
                        className={`border-t border-[#E6FAFF] transition-colors duration-100 hover:bg-[#E6FAFF] ${
                          isActive
                            ? "bg-[#E6FAFF]"
                            : i % 2 === 0
                              ? "bg-white"
                              : "bg-[#F1F2FC]"
                        }`}
                      >
                        <td className="px-6 py-3.5 font-medium text-[#1C1C1C]">
                          <div className="flex items-center gap-2">
                            <div
                              className="w-2 h-2 rounded-sm flex-shrink-0"
                              style={{
                                background: [
                                  "#E6FAFF",
                                  "#2695EB",
                                  "#00377F",
                                  "#1C1C1C",
                                ][Math.min(i, 3)],
                                border:
                                  i === 0 ? "1.5px solid #2695EB" : "none",
                              }}
                            />
                            {rate.minUnit} – {rate.maxUnit}
                            {isActive && (
                              <span className="text-xs bg-[#00377F] text-white px-2 py-0.5 rounded-full ml-1">
                                Current Tier
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 font-mono font-semibold text-[#00377F]">
                          Rs. {parseFloat(rate.rate).toFixed(2)}
                        </td>
                        <td className="px-4 py-3.5 text-[#1C1C1C] opacity-70">
                          Rs. {parseFloat(rate.serviceCharge).toFixed(2)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {waterRates.length === 0 && !error && (
            <div className="bg-[#E6FAFF] border border-[#2695EB]/20 text-[#00377F] px-4 py-3 rounded-xl text-xs">
              No water rates configured yet. Please contact administration.
            </div>
          )}
        </div>

        {/* RIGHT col: sidebar */}
        <div className="col-span-1 flex flex-col gap-4">
          {/* Total bill — navy hero card */}
          <div className="bg-[#00377F] rounded-2xl p-5 text-white shadow-sm">
            <p className="text-xs uppercase tracking-widest opacity-60 mb-3 font-medium">
              Estimated Bill
            </p>
            {calculated && billDetails ? (
              <>
                <p className="text-4xl font-semibold tracking-tight mb-1">
                  {Number(billDetails.totalAmount).toLocaleString("en-LK", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </p>
                <p className="text-xs opacity-50 mb-4">
                  Rs. ·{" "}
                  {new Date(
                    new Date().getFullYear(),
                    billDetails.month - 1,
                  ).toLocaleString("en-US", { month: "long", year: "numeric" })}
                </p>
                <div className="border-t border-white/10 pt-4 space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="opacity-50">Meter</span>
                    <span className="font-medium">{billDetails.meterName}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="opacity-50">Total used</span>
                    <span className="font-medium">
                      {billDetails.totalUnits?.toFixed(2)} m³
                    </span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="opacity-50">Service charge</span>
                    <span className="font-medium">
                      Rs. {billDetails.serviceCharge?.toFixed(2) ?? "—"}
                    </span>
                  </div>
                </div>
              </>
            ) : (
              <div className="py-6 text-sm opacity-40">
                Select a meter and month to calculate
              </div>
            )}
          </div>

          {/* Reading summary */}
          {calculated && billDetails && (
            <div className="bg-white rounded-2xl p-5 border border-[#E6FAFF] shadow-sm">
              <p className="text-xs uppercase tracking-widest text-[#2695EB] font-medium mb-3">
                Reading Summary
              </p>
              <div className="space-y-0">
                {[
                  {
                    label: "Starting",
                    value: billDetails.startingUnits?.toFixed(2) ?? "—",
                    unit: "m³",
                  },
                  {
                    label: "Ending",
                    value: billDetails.endingUnits?.toFixed(2) ?? "—",
                    unit: "m³",
                  },
                  {
                    label: "Consumed",
                    value: billDetails.totalUnits?.toFixed(2) ?? "—",
                    unit: "m³",
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between py-2.5 border-b border-[#E6FAFF] last:border-0"
                  >
                    <span className="text-xs text-[#1C1C1C] opacity-50">
                      {item.label}
                    </span>
                    <span className="text-sm font-semibold text-[#1C1C1C]">
                      {item.value}{" "}
                      <span className="text-xs font-normal text-[#2695EB]">
                        {item.unit}
                      </span>
                    </span>
                  </div>
                ))}
              </div>

              {/* Consumption progress bar */}
              <div className="mt-4">
                <div className="flex justify-between text-xs text-[#1C1C1C] opacity-40 mb-1.5">
                  <span>Consumption level</span>
                  <span>
                    {Math.min(
                      Math.round(((billDetails.totalUnits || 0) / 60) * 100),
                      100,
                    )}
                    %
                  </span>
                </div>
                <div className="w-full bg-[#F1F2FC] rounded-full h-1.5">
                  <div
                    className={`h-1.5 rounded-full transition-all duration-500 ${
                      (billDetails.totalUnits || 0) > 60
                        ? "bg-[#E24B4A]"
                        : (billDetails.totalUnits || 0) > 30
                          ? "bg-[#EF9F27]"
                          : "bg-[#2695EB]"
                    }`}
                    style={{
                      width: `${Math.min(((billDetails.totalUnits || 0) / 60) * 100, 100)}%`,
                    }}
                  />
                </div>
                <p className="text-xs text-[#1C1C1C] opacity-30 mt-1.5">
                  {(billDetails.totalUnits || 0) > 60
                    ? "Above Tier 3 threshold"
                    : (billDetails.totalUnits || 0) > 30
                      ? "Within Tier 2 range"
                      : "Within Tier 1 range"}
                </p>
              </div>
            </div>
          )}

          {/* Observation */}
          <div className="bg-white rounded-2xl p-5 border border-[#E6FAFF] shadow-sm h-fit max-w-full self-start">
            <p className="text-xs uppercase tracking-widest text-[#2695EB] font-medium mb-3">
              Observation
            </p>
            <p className="text-xs text-[#1C1C1C] opacity-60 leading-relaxed">
              {calculated && billDetails?.totalUnits
                ? billDetails.totalUnits > 30
                  ? `Usage of ${billDetails.totalUnits.toFixed(2)} m³ has entered a higher tariff tier. Consider reducing consumption to lower your bill next cycle.`
                  : `Usage of ${billDetails.totalUnits.toFixed(2)} m³ is within the lower tariff bands — good conservation practice.`
                : "Select a meter and month, then calculate to see personalised insights here."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
