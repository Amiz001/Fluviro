import { useEffect, useMemo, useState } from "react";
import { adminAPI } from "../../services/api";
import ExportPDF from "../../services/ExportPDF";

const EMPTY_FORM = {
  minUnit: "",
  maxUnit: "",
  rate: "",
  serviceCharge: "",
};

const RateManagementScreen = () => {
  const [rates, setRates] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [newTierForm, setNewTierForm] = useState(EMPTY_FORM);
  const [editingRateId, setEditingRateId] = useState(null);
  const [editForm, setEditForm] = useState(EMPTY_FORM);

  const fetchRates = async () => {
    try {
      setIsLoading(true);
      setError("");
      const response = await adminAPI.getWaterRates();
      setRates(response?.data?.waterRates || []);
    } catch (fetchError) {
      if (fetchError?.response?.status === 404) {
        setRates([]);
        return;
      }
      console.error("Failed to fetch rates:", fetchError);
      setError(
        fetchError?.response?.data?.message || "Failed to load water rates",
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRates();
  }, []);

  const onCreateRate = async (e) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      setError("");

      await adminAPI.createWaterRate({
        minUnit: Number(newTierForm.minUnit),
        maxUnit: Number(newTierForm.maxUnit),
        rate: Number(newTierForm.rate),
        serviceCharge: Number(newTierForm.serviceCharge),
      });

      setNewTierForm(EMPTY_FORM);
      await fetchRates();
    } catch (createError) {
      console.error("Failed to create rate:", createError);
      setError(
        createError?.response?.data?.message || "Failed to create rate tier",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const beginEdit = (rate) => {
    setEditingRateId(rate?._id || null);
    setEditForm({
      minUnit: String(rate?.minUnit ?? ""),
      maxUnit: String(rate?.maxUnit ?? ""),
      rate: String(rate?.rate ?? ""),
      serviceCharge: String(rate?.serviceCharge ?? ""),
    });
  };

  const cancelEdit = () => {
    setEditingRateId(null);
    setEditForm(EMPTY_FORM);
  };

  const saveEdit = async (rateId) => {
    try {
      setIsSubmitting(true);
      setError("");

      await adminAPI.updateWaterRate(rateId, {
        minUnit: Number(editForm.minUnit),
        maxUnit: Number(editForm.maxUnit),
        rate: Number(editForm.rate),
        serviceCharge: Number(editForm.serviceCharge),
      });

      cancelEdit();
      await fetchRates();
    } catch (updateError) {
      console.error("Failed to update rate:", updateError);
      setError(
        updateError?.response?.data?.message || "Failed to update rate tier",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const sortedRates = useMemo(
    () => [...rates].sort((a, b) => Number(a.minUnit) - Number(b.minUnit)),
    [rates],
  );

  return (
    <div className="space-y-5 p-7">
		<div className="flex items-start justify-between mb-8 px-2">
          <div>
            <h1 className="text-[22px] font-bold text-[#1C1C1C] tracking-tight">
              Rate Management
            </h1>
            <p className="text-sm text-gray-400 mt-0.5">Manage tariff tiers and service charges.</p>
          </div>    
        </div>
      <div className="bg-white rounded-2xl border border-[#E6FAFF] p-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-[#1C1C1C]">
              Tariff Tier Management
            </h2>
            <p className="text-xs text-[#1C1C1C] opacity-50 mt-1">
              Create and update water tariff tiers including min/max units, rate
              per m3, and service charges.
            </p>
          </div>

          <button
            type="button"
            onClick={() => ExportPDF.generateTariffReportPDF(sortedRates)}
            className="bg-[#00377F] hover:bg-[#2695EB] text-white text-sm font-medium px-5 py-2.5 rounded-xl transition-colors"
          >
            Download Tariff PDF
          </button>
        </div>

        <form
          onSubmit={onCreateRate}
          className="grid grid-cols-1 md:grid-cols-5 gap-3 mt-4"
        >
          <input
            type="number"
            min="0"
            step="0.01"
            value={newTierForm.minUnit}
            onChange={(e) =>
              setNewTierForm((p) => ({ ...p, minUnit: e.target.value }))
            }
            placeholder="Min unit"
            className="bg-[#F1F2FC] border border-[#E6FAFF] rounded-xl px-4 py-2.5 text-sm"
            required
          />
          <input
            type="number"
            min="0"
            step="0.01"
            value={newTierForm.maxUnit}
            onChange={(e) =>
              setNewTierForm((p) => ({ ...p, maxUnit: e.target.value }))
            }
            placeholder="Max unit"
            className="bg-[#F1F2FC] border border-[#E6FAFF] rounded-xl px-4 py-2.5 text-sm"
            required
          />
          <input
            type="number"
            min="0"
            step="0.01"
            value={newTierForm.rate}
            onChange={(e) =>
              setNewTierForm((p) => ({ ...p, rate: e.target.value }))
            }
            placeholder="Rate (Rs/m3)"
            className="bg-[#F1F2FC] border border-[#E6FAFF] rounded-xl px-4 py-2.5 text-sm"
            required
          />
          <input
            type="number"
            min="0"
            step="0.01"
            value={newTierForm.serviceCharge}
            onChange={(e) =>
              setNewTierForm((p) => ({ ...p, serviceCharge: e.target.value }))
            }
            placeholder="Service charge"
            className="bg-[#F1F2FC] border border-[#E6FAFF] rounded-xl px-4 py-2.5 text-sm"
            required
          />
          <button
            type="submit"
            disabled={isSubmitting}
            className="bg-[#2695EB] hover:bg-[#00377F] text-white text-sm font-medium px-5 py-2.5 rounded-xl transition-colors disabled:opacity-50"
          >
            Add Tier
          </button>
        </form>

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
                Tier
              </th>
              <th className="text-left text-xs font-semibold text-[#E6FAFF] uppercase tracking-widest px-4 py-3.5">
                Min Unit
              </th>
              <th className="text-left text-xs font-semibold text-[#E6FAFF] uppercase tracking-widest px-4 py-3.5">
                Max Unit
              </th>
              <th className="text-left text-xs font-semibold text-[#E6FAFF] uppercase tracking-widest px-4 py-3.5">
                Rate (Rs/m3)
              </th>
              <th className="text-left text-xs font-semibold text-[#E6FAFF] uppercase tracking-widest px-4 py-3.5">
                Service Charge (Rs)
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
                  Loading tariff tiers...
                </td>
              </tr>
            ) : sortedRates.length === 0 ? (
              <tr>
                <td
                  colSpan="6"
                  className="px-6 py-10 text-center text-[#1C1C1C] opacity-60"
                >
                  No tariff tiers available.
                </td>
              </tr>
            ) : (
              sortedRates.map((rate, index) => {
                const isEditing = editingRateId === rate?._id;
                return (
                  <tr
                    key={rate?._id || index}
                    className={`border-t border-[#E6FAFF] ${index % 2 === 0 ? "bg-white" : "bg-[#F1F2FC]"}`}
                  >
                    <td className="px-6 py-4 text-[#1C1C1C] font-medium">
                      Tier {index + 1}
                    </td>
                    <td className="px-4 py-4">
                      {isEditing ? (
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={editForm.minUnit}
                          onChange={(e) =>
                            setEditForm((p) => ({
                              ...p,
                              minUnit: e.target.value,
                            }))
                          }
                          className="w-full border border-[#E6FAFF] rounded-lg px-3 py-1.5"
                        />
                      ) : (
                        Number(rate?.minUnit || 0).toFixed(2)
                      )}
                    </td>
                    <td className="px-4 py-4">
                      {isEditing ? (
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={editForm.maxUnit}
                          onChange={(e) =>
                            setEditForm((p) => ({
                              ...p,
                              maxUnit: e.target.value,
                            }))
                          }
                          className="w-full border border-[#E6FAFF] rounded-lg px-3 py-1.5"
                        />
                      ) : (
                        Number(rate?.maxUnit || 0).toFixed(2)
                      )}
                    </td>
                    <td className="px-4 py-4 text-[#00377F] font-semibold">
                      {isEditing ? (
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={editForm.rate}
                          onChange={(e) =>
                            setEditForm((p) => ({ ...p, rate: e.target.value }))
                          }
                          className="w-full border border-[#E6FAFF] rounded-lg px-3 py-1.5"
                        />
                      ) : (
                        Number(rate?.rate || 0).toFixed(2)
                      )}
                    </td>
                    <td className="px-4 py-4">
                      {isEditing ? (
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={editForm.serviceCharge}
                          onChange={(e) =>
                            setEditForm((p) => ({
                              ...p,
                              serviceCharge: e.target.value,
                            }))
                          }
                          className="w-full border border-[#E6FAFF] rounded-lg px-3 py-1.5"
                        />
                      ) : (
                        Number(rate?.serviceCharge || 0).toFixed(2)
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        {isEditing ? (
                          <>
                            <button
                              onClick={() => saveEdit(rate?._id)}
                              disabled={isSubmitting}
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
                          <button
                            onClick={() => beginEdit(rate)}
                            disabled={isSubmitting}
                            className="px-3 py-1.5 rounded-lg bg-[#E6FAFF] text-[#00377F] text-xs font-semibold"
                          >
                            Edit
                          </button>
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

export default RateManagementScreen;
