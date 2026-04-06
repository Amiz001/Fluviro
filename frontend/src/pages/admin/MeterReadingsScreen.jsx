import { useEffect, useMemo, useState } from "react";
import { adminAPI, meterAPI } from "../../services/api";

const EMPTY_FILTERS = {
  email: "",
  meterName: "",
  location: "",
};

const formatTimestamp = (timestamp) => {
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

const MeterReadingsScreen = () => {
  const [readings, setReadings] = useState([]);
  const [users, setUsers] = useState([]);
  const [meters, setMeters] = useState([]);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState(EMPTY_FILTERS);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [editingReadingId, setEditingReadingId] = useState(null);
  const [editForm, setEditForm] = useState({ meterName: "", reading: "" });

  const fetchData = async () => {
    try {
      setIsLoading(true);
      setError("");
      const [readingResponse, userResponse, meterResponse] = await Promise.all([
        adminAPI.getAllMeterReadings(),
        adminAPI.getAllUsers(),
        meterAPI.getAllWaterMeters(),
      ]);
      setReadings(readingResponse?.data || []);
      setUsers(userResponse?.data?.users || userResponse?.data || []);
      setMeters(meterResponse?.data?.waterMeters || []);
    } catch (fetchError) {
      console.error("Failed to fetch admin readings data:", fetchError);
      setError(
        fetchError?.response?.data?.message || "Failed to load meter readings",
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const userMap = useMemo(
    () => new Map(users.map((user) => [String(user?._id), user?.email || "-"])),
    [users],
  );

  const locationMap = useMemo(
    () =>
      new Map(
        meters.map((meter) => [
          `${String(meter?.userId)}::${String(meter?.meterName || "")}`,
          meter?.location?.locationName || "-",
        ]),
      ),
    [meters],
  );

  const enrichedReadings = useMemo(
    () =>
      readings.map((reading) => {
        const readingUserId = String(reading?.userId || "");
        const meterName = String(reading?.meterName || "");
        return {
          ...reading,
          userEmail: userMap.get(readingUserId) || "-",
          locationName:
            locationMap.get(`${readingUserId}::${meterName}`) || "-",
        };
      }),
    [readings, userMap, locationMap],
  );

  const filteredReadings = useMemo(() => {
    const emailQuery = appliedFilters.email.trim().toLowerCase();
    const meterQuery = appliedFilters.meterName.trim().toLowerCase();
    const locationQuery = appliedFilters.location.trim().toLowerCase();
    return enrichedReadings.filter((reading) => {
      const readingEmail = String(reading.userEmail || "").toLowerCase();
      const readingMeter = String(reading.meterName || "").toLowerCase();
      const readingLocation = String(reading.locationName || "").toLowerCase();
      return (
        (!emailQuery || readingEmail.includes(emailQuery)) &&
        (!meterQuery || readingMeter.includes(meterQuery)) &&
        (!locationQuery || readingLocation.includes(locationQuery))
      );
    });
  }, [enrichedReadings, appliedFilters]);

  const handleApplyFilters = (e) => {
    e.preventDefault();
    setAppliedFilters({
      email: filters.email,
      meterName: filters.meterName,
      location: filters.location,
    });
  };

  const clearFilters = () => {
    setFilters(EMPTY_FILTERS);
    setAppliedFilters(EMPTY_FILTERS);
  };

  const beginEdit = (reading) => {
    setEditingReadingId(reading?._id || null);
    setEditForm({
      meterName: reading?.meterName || "",
      reading: reading?.reading ?? "",
    });
  };

  const cancelEdit = () => {
    setEditingReadingId(null);
    setEditForm({ meterName: "", reading: "" });
  };

  const saveEdit = async (reading) => {
    if (!reading?._id) return;
    try {
      setIsSubmitting(true);
      setError("");
      await adminAPI.updateMeterReadingAdmin(String(reading._id), {
        oldMeterName: reading.meterName,
        newMeterName: editForm.meterName,
        timeStamp: reading.timeStamp,
        reading: Number(editForm.reading),
      });
      cancelEdit();
      await fetchData();
    } catch (updateError) {
      console.error("Failed to update reading:", updateError);
      setError(
        updateError?.response?.data?.message ||
          "Failed to update meter reading",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const deleteReading = async (readingId) => {
    if (!readingId) return;
    const confirmed = window.confirm(
      "Delete this meter reading? This action cannot be undone.",
    );
    if (!confirmed) return;
    try {
      setIsSubmitting(true);
      setError("");
      await adminAPI.deleteMeterReadingAdmin(readingId);
      await fetchData();
    } catch (deleteError) {
      console.error("Failed to delete reading:", deleteError);
      setError(
        deleteError?.response?.data?.message ||
          "Failed to delete meter reading",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-5 p-7">
      <div className="flex items-start justify-between mb-8 px-2">
        <div>
          <h1 className="text-[22px] font-bold text-[#1C1C1C] tracking-tight">
            Meter Readings
          </h1>
          <p className="text-sm text-gray-400 mt-0.5">
            View and manage all meter readings submitted by users
          </p>
        </div>
      </div>
      <div className="bg-white rounded-2xl border border-[#E6FAFF] p-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-[#1C1C1C]">
              Meter Reading Management
            </h2>
            <p className="text-xs text-[#1C1C1C] opacity-50 mt-1">
              View all meter readings submitted by users and manage them from
              one place.
            </p>
          </div>
          <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold bg-[#E6FAFF] text-[#00377F] h-fit">
            {filteredReadings.length} records
          </span>
        </div>
        <form
          onSubmit={handleApplyFilters}
          className="grid grid-cols-1 md:grid-cols-4 gap-3 mt-4"
        >
          <input
            type="text"
            value={filters.email}
            onChange={(e) =>
              setFilters((p) => ({ ...p, email: e.target.value }))
            }
            placeholder="Filter by user email"
            className="bg-[#F1F2FC] border border-[#E6FAFF] rounded-xl px-4 py-2.5 text-sm"
          />
          <input
            type="text"
            value={filters.meterName}
            onChange={(e) =>
              setFilters((p) => ({ ...p, meterName: e.target.value }))
            }
            placeholder="Filter by meter name"
            className="bg-[#F1F2FC] border border-[#E6FAFF] rounded-xl px-4 py-2.5 text-sm"
          />
          <input
            type="text"
            value={filters.location}
            onChange={(e) =>
              setFilters((p) => ({ ...p, location: e.target.value }))
            }
            placeholder="Filter by location"
            className="bg-[#F1F2FC] border border-[#E6FAFF] rounded-xl px-4 py-2.5 text-sm"
          />
          <div className="flex gap-3">
            <button
              type="submit"
              className="flex-1 bg-[#00377F] hover:bg-[#2695EB] text-white text-sm font-medium px-5 py-2.5 rounded-xl transition-colors"
            >
              Apply
            </button>
            <button
              type="button"
              onClick={clearFilters}
              className="flex-1 bg-[#F1F2FC] border border-[#E6FAFF] text-[#1C1C1C] text-sm font-medium px-5 py-2.5 rounded-xl hover:bg-[#E6FAFF] transition-colors"
            >
              Clear
            </button>
          </div>
        </form>
        {(appliedFilters.email ||
          appliedFilters.meterName ||
          appliedFilters.location) && (
          <p className="text-xs text-[#1C1C1C] opacity-50 mt-3">
            Active filters: {appliedFilters.email || "any email"} ·{" "}
            {appliedFilters.meterName || "any meter"} ·{" "}
            {appliedFilters.location || "any location"}
          </p>
        )}
        {error && (
          <div className="mt-4 bg-[#FEE2E2] border border-[#F09595] text-[#991B1B] px-4 py-3 rounded-xl text-xs">
            {error}
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-[#E6FAFF] overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-[#00377F]">
              <th className="text-left text-xs font-semibold text-[#E6FAFF] uppercase tracking-widest px-6 py-3.5">
                User Email
              </th>
              <th className="text-left text-xs font-semibold text-[#E6FAFF] uppercase tracking-widest px-4 py-3.5">
                Meter Name
              </th>
              <th className="text-left text-xs font-semibold text-[#E6FAFF] uppercase tracking-widest px-4 py-3.5">
                Location
              </th>
              <th className="text-left text-xs font-semibold text-[#E6FAFF] uppercase tracking-widest px-4 py-3.5">
                Timestamp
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
                  colSpan="6"
                  className="px-6 py-10 text-center text-[#1C1C1C] opacity-60"
                >
                  Loading meter readings...
                </td>
              </tr>
            ) : filteredReadings.length === 0 ? (
              <tr>
                <td
                  colSpan="6"
                  className="px-6 py-10 text-center text-[#1C1C1C] opacity-60"
                >
                  No meter readings found.
                </td>
              </tr>
            ) : (
              filteredReadings.map((reading, index) => {
                const isEditing = editingReadingId === reading?._id;
                return (
                  <tr
                    key={reading?._id || index}
                    className={`border-t border-[#E6FAFF] ${index % 2 === 0 ? "bg-white" : "bg-[#F1F2FC]"}`}
                  >
                    <td className="px-6 py-4 text-[#1C1C1C]">
                      {reading.userEmail}
                    </td>
                    <td className="px-4 py-4">
                      {isEditing ? (
                        <input
                          value={editForm.meterName}
                          onChange={(e) =>
                            setEditForm((p) => ({
                              ...p,
                              meterName: e.target.value,
                            }))
                          }
                          className="w-full border border-[#E6FAFF] rounded-lg px-3 py-1.5"
                        />
                      ) : (
                        <span className="font-medium text-[#00377F]">
                          {reading?.meterName || "-"}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-4 text-[#1C1C1C]">
                      {reading.locationName}
                    </td>
                    <td className="px-4 py-4 text-[#1C1C1C] whitespace-nowrap">
                      {formatTimestamp(reading?.timeStamp)}
                    </td>
                    <td className="px-4 py-4">
                      {isEditing ? (
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={editForm.reading}
                          onChange={(e) =>
                            setEditForm((p) => ({
                              ...p,
                              reading: e.target.value,
                            }))
                          }
                          className="w-full border border-[#E6FAFF] rounded-lg px-3 py-1.5"
                        />
                      ) : (
                        <span className="font-mono text-[#00377F] font-semibold">
                          {Number(reading?.reading || 0).toFixed(2)}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        {isEditing ? (
                          <>
                            <button
                              onClick={() => saveEdit(reading)}
                              disabled={isSubmitting || !editForm.meterName}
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
                              onClick={() => beginEdit(reading)}
                              disabled={isSubmitting}
                              className="px-3 py-1.5 rounded-lg bg-[#E6FAFF] text-[#00377F] text-xs font-semibold"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => deleteReading(reading?._id)}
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

export default MeterReadingsScreen;
