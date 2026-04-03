import { useState, useMemo } from "react";
import { Calendar, momentLocalizer } from "react-big-calendar";
import moment from "moment";
import "react-big-calendar/lib/css/react-big-calendar.css";
import { ChevronLeft, ChevronRight } from "lucide-react";


const localizer = momentLocalizer(moment);

//calander header component
const CustomToolbar = ({ date, onNavigate }) => (
  <div className="flex items-center justify-between px-4 py-3 bg-[#00377f] rounded-t-xl">
    <span className="text-[11px] font-semibold tracking-widest uppercase text-sky-300 select-none">
      Calendar
    </span>
    <div className="flex items-center gap-2">
      <button onClick={() => onNavigate("PREV")} className="w-7 h-7 rounded-lg flex items-center justify-center bg-white/10 hover:bg-white/25 active:scale-90 transition-all text-white border-0 cursor-pointer">
        <ChevronLeft size={13} strokeWidth={2.5} />
      </button>
      <span className="text-[12px] font-semibold text-white min-w-[110px] text-center select-none">
        {date.toLocaleString("default", { month: "long" })} {date.getFullYear()}
      </span>
      <button onClick={() => onNavigate("NEXT")} className="w-7 h-7 rounded-lg flex items-center justify-center bg-white/10 hover:bg-white/25 active:scale-90 transition-all text-white border-0 cursor-pointer">
        <ChevronRight size={13} strokeWidth={2.5} />
      </button>
    </div>
    <button onClick={() => onNavigate("TODAY")} className="text-[10px] font-semibold text-sky-300 hover:text-white bg-white/10 hover:bg-white/20 px-2.5 py-1 rounded-lg transition-all border-0 cursor-pointer">
      Today
    </button>
  </div>
);

//show red dot
const CustomEvent = ({ event }) => {
  return (
    <div className="flex items-center gap-1 px-1 py-0.5 rounded-md text-[9px] font-medium leading-none text-slate-700 truncate">
      <span className="w-1.5 h-1.5 rounded-full flex-shrink-0 bg-red-500" />
      <span className="truncate">{event.title}</span>
    </div>
  );
};

// Custom styles for the calendar to match the app's design
const calendarStyles = `
  .rbc-tailwind .rbc-calendar { font-family: inherit; border: none; }
  .rbc-tailwind .rbc-month-view { border: none; }
  .rbc-tailwind .rbc-header { padding: 8px 0; font-size: 10px; font-weight: 600; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.07em; background: #f8fafc; border: none; border-bottom: 1px solid #f1f5f9; }
  .rbc-tailwind .rbc-header + .rbc-header { border-left: none; }
  .rbc-tailwind .rbc-month-row { border-top: 1px solid #f1f5f9; overflow: visible; }
  .rbc-tailwind .rbc-month-row + .rbc-month-row { border-top: 1px solid #f1f5f9; }
  .rbc-tailwind .rbc-day-bg { border-right: none; }
  .rbc-tailwind .rbc-month-header { border-bottom: none; }
  .rbc-tailwind .rbc-date-cell { padding: 4px 8px 2px; font-size: 11px; font-weight: 500; color: #475569; text-align: right; }
  .rbc-tailwind .rbc-date-cell.rbc-off-range { color: #cbd5e1; }
  .rbc-tailwind .rbc-today { background: #eff6ff; }
  .rbc-tailwind .rbc-date-cell.rbc-now a { color: #2695eb; font-weight: 700; }
  .rbc-tailwind .rbc-day-bg:hover { background: #f8fafc; cursor: pointer; }
  .rbc-tailwind .rbc-event { background: transparent; border: none; padding: 1px 2px; box-shadow: none; }
  .rbc-tailwind .rbc-event:focus { outline: none; }
  .rbc-tailwind .rbc-event-content { font-size: 9px; }
  .rbc-tailwind .rbc-show-more { font-size: 10px; color: #2695eb; font-weight: 600; padding: 0 6px; background: transparent; }
`;

// Main calendar view component
export default function CalendarView({ reminders = [], onDateSelect }) {
  const [current, setCurrent] = useState(new Date());

  const events = useMemo(() =>
    reminders.map((r) => ({
      title: r.title || "Reminder",
      start: new Date(r.date),
      end: new Date(r.date),
      allDay: true,
      resource: r,
    })),
    [reminders]
  );

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      <style>{calendarStyles}</style>
      <div className="rbc-tailwind">
        <Calendar
          localizer={localizer}
          events={events}
          date={current}
          onNavigate={setCurrent}
          view="month"
          views={["month"]}
          selectable
          onSelectSlot={(slot) => onDateSelect?.(slot.start)}
          onSelectEvent={(event) => onDateSelect?.(event.start)}
          style={{ height: 380 }}
          components={{ toolbar: CustomToolbar, event: CustomEvent }}
        />
      </div>
    </div>
  );
}
