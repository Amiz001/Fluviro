import { useState } from "react";
import Papa from "papaparse";
import { Download, X, FileText, CheckCircle2 } from "lucide-react";

export default function ExportModal(props) {
  const reminders = props.reminders || [];
  const onClose = props.onClose;
  const onExport = props.onExport;

  const [done, setDone] = useState(false);

  function exportCSV() {
    let data = [];

    for (let i = 0; i < reminders.length; i++) {
      let r = reminders[i];

      data.push({
        ID: r.id,
        Title: r.title,
        Date: r.date,
        Time: r.time,
        Priority: r.priority,
        Repeat: r.repeat,
        Status: r.done ? "Completed" : r.due ? "Due" : "Active",
        Description: r.desc ? r.desc : ""
      });
    }

    let csv = Papa.unparse(data);

    let blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    let url = URL.createObjectURL(blob);

    let link = document.createElement("a");
    link.href = url;
    link.download = "aquasystem_reminders_" + new Date().toISOString().split("T")[0] + ".csv";
    link.click();

    URL.revokeObjectURL(url);

    setDone(true);

    if (onExport) {
      onExport();
    }

    setTimeout(() => {
      onClose();
    }, 1200);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(15,23,42,0.45)", backdropFilter: "blur(2px)" }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-1 w-full" style={{ background: "linear-gradient(90deg,#00377f,#2695eb)" }} />

        <div className="p-5">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-sky-50 flex items-center justify-center flex-shrink-0">
                <FileText size={18} className="text-[#2695eb]" />
              </div>
              <div>
                <h2 className="text-[15px] font-semibold text-slate-800 leading-tight">Export Reminders</h2>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {reminders.length} reminder{reminders.length !== 1 ? "s" : ""} will be exported
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-all border-0 cursor-pointer"
            >
              <X size={14} />
            </button>
          </div>

          <div className="flex items-center gap-2 bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 mb-5">
            <div className="w-1.5 h-1.5 rounded-full bg-[#2695eb] flex-shrink-0" />
            <p className="text-[11px] text-slate-500">
              Exports as <span className="font-semibold text-slate-700">.csv</span> — open in Excel, Google Sheets, or any spreadsheet app.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl text-[12px] font-semibold border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition-all cursor-pointer"
            >
              Cancel
            </button>

            <button
              onClick={exportCSV}
              disabled={done}
              className="flex-1 py-2.5 rounded-xl text-[12px] font-semibold text-white flex items-center justify-center gap-1.5 hover:opacity-90 active:scale-95 transition-all cursor-pointer disabled:opacity-70 border-0"
              style={{ background: done ? "#10b981" : "linear-gradient(135deg,#00377f,#1560bd)" }}
            >
              {done ? (
                <>
                  <CheckCircle2 size={14} /> Exported!
                </>
              ) : (
                <>
                  <Download size={13} /> Export CSV
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}