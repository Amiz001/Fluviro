import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { userAPI } from "../../../services/api";
import { useAuth } from "../../../hooks/useAuth";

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

const formatDateTime = (timestamp) => {
  if (!timestamp) return "-";
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const AllReadingsScreen = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();

  const userId = resolveUserId(user);
  const queryMeterName = (searchParams.get("meterName") || "").trim();

  const [meters, setMeters] = useState([]);
  const [selectedMeterName, setSelectedMeterName] = useState("");
  const [readings, setReadings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [editingRowId, setEditingRowId] = useState(null);
  const [editedReading, setEditedReading] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchMeters = async () => {
      if (!userId) {
        setMeters([]);
        setSelectedMeterName("");
        return;
      }

      try {
        const response = await userAPI.getWaterMeters(userId);
        const meterList = response?.data?.waterMeters || [];
        setMeters(meterList);

        const meterNames = meterList
          .map((meter) => meter?.meterName || meter?.name)
          .filter(Boolean);

        const initialMeter = meterNames.includes(queryMeterName)
          ? queryMeterName
          : meterNames[0] || "";

        setSelectedMeterName(initialMeter);
      } catch (fetchError) {
        console.error("Failed to fetch meters:", fetchError);
        setError("Failed to load meters");
      }
    };

    fetchMeters();
  }, [userId, queryMeterName]);

  const fetchReadings = async () => {
    if (!userId) {
      setReadings([]);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError("");

      const response = await userAPI.getMeterReadings();
      const allReadings = response?.data || [];

      const relevantReadings = allReadings
        .filter(
          (reading) =>
            String(reading?.userId) === String(userId) &&
            reading?.meterName === selectedMeterName,
        )
        .sort((a, b) => new Date(b?.timeStamp) - new Date(a?.timeStamp));

      setReadings(relevantReadings);
    } catch (fetchError) {
      console.error("Failed to fetch readings:", fetchError);
      setError("Failed to load meter readings");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!selectedMeterName) {
      setReadings([]);
      setIsLoading(false);
      return;
    }
    fetchReadings();
  }, [selectedMeterName, userId]);

  const canSubmitUpdate = useMemo(() => {
    const numericValue = Number(editedReading);
    return Number.isFinite(numericValue) && numericValue >= 0;
  }, [editedReading]);

  const beginEdit = (row) => {
    setEditingRowId(row?._id);
    setEditedReading(String(row?.reading ?? ""));
  };

  const cancelEdit = () => {
    setEditingRowId(null);
    setEditedReading("");
  };

  const saveEdit = async (row) => {
    if (!userId || !row?._id || !canSubmitUpdate) {
      return;
    }

    try {
      setIsSubmitting(true);
      await userAPI.updateMeterReading(userId, {
        oldMeterName: row.meterName,
        timeStamp: row.timeStamp,
        reading: Number(editedReading),
      });

      cancelEdit();
      await fetchReadings();
    } catch (updateError) {
      console.error("Failed to update reading:", updateError);
      window.alert(
        updateError?.response?.data?.message || "Failed to update reading",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const deleteReading = async (readingId) => {
    if (!readingId) return;

    const confirmed = window.confirm(
      "Delete this reading? This action cannot be undone.",
    );
    if (!confirmed) return;

    try {
      setIsSubmitting(true);
      await userAPI.deleteMeterReading(readingId);
      await fetchReadings();
    } catch (deleteError) {
      console.error("Failed to delete reading:", deleteError);
      window.alert(
        deleteError?.response?.data?.message || "Failed to delete reading",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F1F2FC] px-10 py-20">
      {/*Page header */}
      <div className="flex items-center justify-between mb-7 gap-4 flex-wrap">
        <div>
          <p className="text-xs font-semibold tracking-widest text-[#2695EB] uppercase mb-1">
            Usage details
          </p>
          <h1 className="text-5xl font-semibold text-[#1C1C1C] tracking-tight leading-tight">
            All Meter Readings
          </h1>
          <p className="text-sm text-[#1C1C1C] opacity-60 mt-2">
            Filtered by logged-in user and selected meter.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedMeterName}
            onChange={(e) => setSelectedMeterName(e.target.value)}
            className="border border-[#E6FAFF] rounded-xl px-4 py-2.5 text-sm bg-white"
          >
            {meters.length > 0 ? (
              meters.map((meter) => {
                const meterName = meter?.meterName || meter?.name;
                return (
                  <option
                    key={meter?._id || meter?.id || meterName}
                    value={meterName}
                  >
                    {meterName}
                  </option>
                );
              })
            ) : (
              <option value="">No meters available</option>
            )}
          </select>

          <button
            onClick={() => navigate("/user/usage")}
            className="bg-[#00377F] hover:bg-[#2695EB] text-white text-sm font-medium px-5 py-2.5 rounded-xl transition-colors duration-200"
          >
            Back to usage
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#E6FAFF] overflow-hidden">
        {error && (
          <div className="px-6 py-4 bg-[#FEE2E2] text-[#991B1B] text-sm">
            {error}
          </div>
        )}

        {/*Meter readings table */}
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-[#00377F]">
              <th className="text-left text-xs font-semibold text-[#E6FAFF] uppercase tracking-widest px-6 py-3.5">
                Timestamp
              </th>
              <th className="text-left text-xs font-semibold text-[#E6FAFF] uppercase tracking-widest px-4 py-3.5">
                Meter
              </th>
              <th className="text-left text-xs font-semibold text-[#E6FAFF] uppercase tracking-widest px-4 py-3.5">
                Reading (m3)
              </th>
              <th className="text-left text-xs font-semibold text-[#E6FAFF] uppercase tracking-widest px-4 py-3.5">
                Actions
              </th>
            </tr>
          </thead>

          <tbody>
            {isLoading ? (
              <tr>
                <td
                  colSpan="4"
                  className="px-6 py-10 text-center text-[#1C1C1C] opacity-60"
                >
                  Loading readings...
                </td>
              </tr>
            ) : readings.length === 0 ? (
              <tr>
                <td
                  colSpan="4"
                  className="px-6 py-10 text-center text-[#1C1C1C] opacity-60"
                >
                  No readings found for this meter.
                </td>
              </tr>
            ) : (
              readings.map((row, index) => {
                const isEditing = editingRowId === row?._id;

                return (
                  <tr
                    key={
                      row?._id || `${row?.meterName}-${row?.timeStamp}-${index}`
                    }
                    className="border-t border-[#E6FAFF] bg-white"
                  >
                    <td className="px-6 py-4 text-[#1C1C1C] font-medium whitespace-nowrap">
                      {formatDateTime(row?.timeStamp)}
                    </td>
                    <td className="px-4 py-4 text-[#00377F]">
                      {row?.meterName || "-"}
                    </td>
                    <td className="px-4 py-4">
                      {isEditing ? (
                        <input
                          type="number"
                          step="0.1"
                          min="0"
                          value={editedReading}
                          onChange={(e) => setEditedReading(e.target.value)}
                          className="border border-[#E6FAFF] rounded-lg px-3 py-1.5 w-36"
                        />
                      ) : (
                        <span className="font-mono text-[#00377F] font-semibold">
                          {Number(row?.reading || 0).toFixed(1)}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        {isEditing ? (
                          <>
                            <button
                              onClick={() => saveEdit(row)}
                              disabled={!canSubmitUpdate || isSubmitting}
                              className="px-3 py-1.5 rounded-lg bg-[#00377F] text-white text-xs font-semibold disabled:opacity-50"
                            >
                              Save
                            </button>
                            <button
                              onClick={cancelEdit}
                              disabled={isSubmitting}
                              className="px-3 py-1.5 rounded-lg bg-[#E6FAFF] text-[#00377F] text-xs font-semibold"
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => beginEdit(row)}
                              disabled={isSubmitting}
                              className="px-3 py-1.5 rounded-lg bg-[#E6FAFF] text-[#00377F] text-xs font-semibold"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => deleteReading(row?._id)}
                              disabled={isSubmitting}
                              className="px-3 py-1.5 rounded-lg bg-[#FEE2E2] text-[#991B1B] text-xs font-semibold"
                            >
                              Delete
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AllReadingsScreen;
