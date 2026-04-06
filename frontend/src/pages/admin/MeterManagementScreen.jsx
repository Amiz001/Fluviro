import { useEffect, useMemo, useState } from "react";
import { adminAPI } from "../../services/api.js";
import WaterUsageHeatmap from "../../components/HeatMap.jsx";

const STATUS_OPTIONS = ["active", "inactive", "maintenance"];

const getUserEmail = (userIdValue) => {
  if (!userIdValue) return "-";
  if (typeof userIdValue === "object") return userIdValue.email || "-";
  return "-";
};

const getUserId = (userIdValue) => {
  if (!userIdValue) return "";
  if (typeof userIdValue === "object") return userIdValue._id || "";
  return String(userIdValue);
};

const MeterManagementScreen = () => {
  const [meters, setMeters] = useState([]);
  const [emailFilterInput, setEmailFilterInput] = useState("");
  const [activeEmailFilter, setActiveEmailFilter] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [focusedLocation, setFocusedLocation] = useState(null);

  const [editingMeterId, setEditingMeterId] = useState(null);
  const [editForm, setEditForm] = useState({
    meterName: "",
    locationString: "",
    status: "",
    userId: "",
  });

  const fetchMeters = async (email = "") => {
    try {
      setIsLoading(true);
      setError("");

      const response = await adminAPI.getAllMeters(email);
      setMeters(response?.data?.waterMeters || []);
    } catch (fetchError) {
      console.error("Failed to fetch water meters:", fetchError);
      setError(
        fetchError?.response?.data?.message || "Failed to load water meters",
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMeters(activeEmailFilter);
  }, [activeEmailFilter]);

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    setActiveEmailFilter(emailFilterInput.trim());
  };

  const clearFilter = () => {
    setEmailFilterInput("");
    setActiveEmailFilter("");
  };

  const beginEdit = (meter) => {
    setEditingMeterId(meter?._id || null);
    setEditForm({
      meterName: meter?.meterName || "",
      locationString: meter?.location?.locationName || "",
      status: meter?.status || "active",
      userId: getUserId(meter?.userId),
    });
  };

  const cancelEdit = () => {
    setEditingMeterId(null);
    setEditForm({ meterName: "", locationString: "", status: "", userId: "" });
  };

  const saveEdit = async (meterId) => {
    if (!meterId) return;

    try {
      setIsSubmitting(true);
      setError("");

      await adminAPI.updateMeter(meterId, {
        meterName: editForm.meterName,
        locationString: editForm.locationString,
        status: editForm.status,
        userId: editForm.userId,
      });

      cancelEdit();
      await fetchMeters(activeEmailFilter);
    } catch (updateError) {
      console.error("Failed to update meter:", updateError);
      setError(
        updateError?.response?.data?.message || "Failed to update meter",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const deleteMeter = async (meterId) => {
    if (!meterId) return;

    const confirmed = window.confirm(
      "Delete this water meter? This action cannot be undone.",
    );
    if (!confirmed) return;

    try {
      setIsSubmitting(true);
      setError("");
      await adminAPI.deleteMeter(meterId);
      await fetchMeters(activeEmailFilter);
    } catch (deleteError) {
      console.error("Failed to delete meter:", deleteError);
      setError(
        deleteError?.response?.data?.message || "Failed to delete meter",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const totalMetersLabel = useMemo(
    () => `${meters.length} registered`,
    [meters],
  );

  const focusMeterLocation = (meter) => {
    const lat = Number(meter?.location?.lat);
    const lng = Number(meter?.location?.lon);

    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      return;
    }

    setFocusedLocation({ lat, lng });
  };

  const heatmapData = useMemo(() => {
    return meters
      .map((meter) => {
        const lat = Number(meter?.location?.lat);
        const lng = Number(meter?.location?.lon);

        if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
          return null;
        }

        const status = String(meter?.status || "active").toLowerCase();
        const weight =
          status === "inactive" ? 70 : status === "maintenance" ? 120 : 180;

        return {
          lat,
          lng,
          weight,
        };
      })
      .filter(Boolean);
  }, [meters]);

  return (
    <div className="space-y-5 p-7">
      <div className="flex items-start justify-between mb-8 px-2">
          <div>
            <h1 className="text-[22px] font-bold text-[#1C1C1C] tracking-tight">
              Water Meter Management
            </h1>
            <p className="text-sm text-gray-400 mt-0.5">View, filter, update and delete registered meters</p>
          </div>    
        </div> 
      <div className="bg-white rounded-2xl border border-[#E6EAFF] p-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-[#1C1C1C]">
              Find water meters
            </h2>
            <p className="text-xs text-[#1C1C1C] opacity-50 mt-1">
              View, filter, update, and delete registered water meters.
            </p>
          </div>

          <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold bg-[#E6FAFF] text-[#00377F] h-fit">
            {totalMetersLabel}
          </span>
        </div>

        <form
          onSubmit={handleFilterSubmit}
          className="mt-4 flex flex-col sm:flex-row gap-3"
        >
          <input
            type="email"
            value={emailFilterInput}
            onChange={(e) => setEmailFilterInput(e.target.value)}
            placeholder="Filter by user email"
            className="flex-1 bg-[#F1F2FC] border border-[#E6FAFF] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#2695EB]"
          />
          <button
            type="submit"
            className="bg-[#00377F] hover:bg-[#2695EB] text-white text-sm font-medium px-5 py-2.5 rounded-xl transition-colors"
          >
            Apply filter
          </button>
          <button
            type="button"
            onClick={clearFilter}
            className="bg-[#F1F2FC] border border-[#E6FAFF] text-[#1C1C1C] text-sm font-medium px-5 py-2.5 rounded-xl hover:bg-[#E6FAFF] transition-colors"
          >
            Clear
          </button>
        </form>

        {activeEmailFilter && (
          <p className="text-xs text-[#1C1C1C] opacity-50 mt-3">
            Filter active: {activeEmailFilter}
          </p>
        )}

        {error && (
          <div className="mt-4 bg-[#FEE2E2] border border-[#F09595] text-[#991B1B] px-4 py-3 rounded-xl text-xs">
            {error}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 bg-white rounded-2xl border border-[#E6FAFF] overflow-hidden h-fit">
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
                  Status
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
                    colSpan="5"
                    className="px-6 py-10 text-center text-[#1C1C1C] opacity-60"
                  >
                    Loading water meters...
                  </td>
                </tr>
              ) : meters.length === 0 ? (
                <tr>
                  <td
                    colSpan="5"
                    className="px-6 py-10 text-center text-[#1C1C1C] opacity-60"
                  >
                    No water meters found.
                  </td>
                </tr>
              ) : (
                meters.map((meter, index) => {
                  const isEditing = editingMeterId === meter?._id;

                  return (
                    <tr
                      key={meter?._id || index}
                      onClick={() => focusMeterLocation(meter)}
                      className={`border-t border-[#E6FAFF] cursor-pointer ${index % 2 === 0 ? "bg-white" : "bg-[#F1F2FC]"} hover:bg-[#E6FAFF]`}
                    >
                      <td className="px-6 py-4 text-[#1C1C1C]">
                        {getUserEmail(meter?.userId)}
                      </td>
                      <td className="px-4 py-4">
                        {isEditing ? (
                          <input
                            value={editForm.meterName}
                            onChange={(e) =>
                              setEditForm((prev) => ({
                                ...prev,
                                meterName: e.target.value,
                              }))
                            }
                            className="w-full border border-[#E6FAFF] rounded-lg px-3 py-1.5"
                          />
                        ) : (
                          <span className="font-medium text-[#00377F]">
                            {meter?.meterName || "-"}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-4">
                        {isEditing ? (
                          <input
                            value={editForm.locationString}
                            onChange={(e) =>
                              setEditForm((prev) => ({
                                ...prev,
                                locationString: e.target.value,
                              }))
                            }
                            className="w-full border border-[#E6FAFF] rounded-lg px-3 py-1.5"
                          />
                        ) : (
                          <div>
                            <p className="text-[#1C1C1C]">
                              {meter?.location?.locationName || "-"}
                            </p>
                            <p className="text-xs text-[#1C1C1C] opacity-50 mt-0.5">
                              {meter?.location?.lat ?? "-"},{" "}
                              {meter?.location?.lon ?? "-"}
                            </p>
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-4">
                        {isEditing ? (
                          <select
                            value={editForm.status || "active"}
                            onChange={(e) =>
                              setEditForm((prev) => ({
                                ...prev,
                                status: e.target.value,
                              }))
                            }
                            className="border border-[#E6FAFF] rounded-lg px-3 py-1.5 bg-white"
                          >
                            {STATUS_OPTIONS.map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className="inline-flex px-2.5 py-1 rounded-full text-xs bg-[#E6FAFF] text-[#00377F] capitalize">
                            {meter?.status || "active"}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          {isEditing ? (
                            <>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  saveEdit(meter?._id);
                                }}
                                disabled={
                                  isSubmitting ||
                                  !editForm.meterName ||
                                  !editForm.locationString
                                }
                                className="px-3 py-1.5 rounded-lg bg-[#00377F] text-white text-xs font-semibold disabled:opacity-50"
                              >
                                Save
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  cancelEdit();
                                }}
                                disabled={isSubmitting}
                                className="px-3 py-1.5 rounded-lg bg-[#E6FAFF] text-[#00377F] text-xs font-semibold"
                              >
                                Cancel
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  beginEdit(meter);
                                }}
                                disabled={isSubmitting}
                                className="px-3 py-1.5 rounded-lg bg-[#E6FAFF] text-[#00377F] text-xs font-semibold"
                              >
                                Edit
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  deleteMeter(meter?._id);
                                }}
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

        <div className="xl:col-span-1">
          <div className="bg-white rounded-2xl border border-[#E6FAFF] p-4 mb-3">
            <h3 className="text-sm font-semibold text-[#1C1C1C]">
              Meter Location Heat Map
            </h3>
            <p className="text-xs text-[#1C1C1C] opacity-50 mt-1">
              Showing locations for the currently filtered water meters.
            </p>
          </div>
          <WaterUsageHeatmap
            dataPoints={heatmapData}
            renderMode="markers"
            focusPoint={focusedLocation}
          />
        </div>
      </div>
    </div>
  );
};

export default MeterManagementScreen;
