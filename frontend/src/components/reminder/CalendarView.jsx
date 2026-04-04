import { useState } from "react";
import { Calendar, momentLocalizer } from "react-big-calendar";
import moment from "moment";
import "react-big-calendar/lib/css/react-big-calendar.css";
import { ChevronLeft, ChevronRight } from "lucide-react";

var localizer = momentLocalizer(moment);

// Custom top bar for month navigation.
function CustomToolbar(props) {
  var date = props.date;
  var onNavigate = props.onNavigate;

  
  function goPrev() {
    onNavigate("PREV");
  }

  function goNext() {
    onNavigate("NEXT");
  }

  function goToday() {
    onNavigate("TODAY");
  }

  var monthName = date.toLocaleString("default", { month: "long" });
  var year = date.getFullYear();

  return (
    <div className="flex items-center justify-between px-4 py-3 bg-[#00377f] rounded-t-xl">
      <span className="text-[11px] font-semibold tracking-widest uppercase text-sky-300 select-none">
        Calendar
      </span>

      <div className="flex items-center gap-2">
        <button
          onClick={goPrev}
          className="w-7 h-7 rounded-lg flex items-center justify-center bg-white/10 text-white"
        >
          <ChevronLeft size={13} strokeWidth={2.5} />
        </button>

        <span className="text-[12px] font-semibold text-white min-w-[110px] text-center select-none">
          {monthName} {year}
        </span>

        <button
          onClick={goNext}
          className="w-7 h-7 rounded-lg flex items-center justify-center bg-white/10 text-white"
        >
          <ChevronRight size={13} strokeWidth={2.5} />
        </button>
      </div>

      <button
        onClick={goToday}
        className="text-[10px] font-semibold text-sky-300 bg-white/10 px-2.5 py-1 rounded-lg"
      >
        Today
      </button>
    </div>
  );
}

// Simple event pill shown inside a day cell.
function CustomEvent(props) {
  var event = props.event;

  return (
    <div className="flex items-center gap-1 px-1 py-0.5 rounded-md text-[9px] font-medium leading-none text-slate-700 truncate">
      <span className="w-1.5 h-1.5 rounded-full flex-shrink-0 bg-red-500"></span>
      <span className="truncate">{event.title}</span>
    </div>
  );
}

// Scoped style overrides for react-big-calendar.
var calendarStyles = `
.rbc-tailwind .rbc-calendar { font-family: inherit; border: none; }
.rbc-tailwind .rbc-month-view { border: none; }
.rbc-tailwind .rbc-header { padding: 8px 0; font-size: 10px; font-weight: 600; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.07em; background: #f8fafc; border: none; border-bottom: 1px solid #f1f5f9; }
.rbc-tailwind .rbc-month-row { border-top: 1px solid #f1f5f9; }
.rbc-tailwind .rbc-date-cell { padding: 4px 8px 2px; font-size: 11px; font-weight: 500; color: #475569; text-align: right; }
.rbc-tailwind .rbc-today { background: #eff6ff; }
.rbc-tailwind .rbc-event { background: transparent; border: none; padding: 1px 2px; }
.rbc-tailwind .rbc-event-content { font-size: 9px; }
`;

// Main calendar component for reminder date view and selection.
export default function CalendarView(props) {
  var reminders = props.reminders || [];
  var onDateSelect = props.onDateSelect;

  var [current, setCurrent] = useState(new Date());

  // Convert reminders into calendar event objects.
  var events = reminders.map(function (r) {
    return {
      title: r.title ? r.title : "Reminder",
      start: new Date(r.date),
      end: new Date(r.date),
      allDay: true,
      resource: r,
    };
  });

  // Keep calendar month in sync with toolbar navigation.
  function handleNavigate(date) {
    setCurrent(date);
  }

  // Notify parent when an empty day slot is selected.
  function handleSelectSlot(slot) {
    if (onDateSelect) {
      onDateSelect(slot.start);
    }
  }

  // Notify parent when an existing reminder event is selected.
  function handleSelectEvent(event) {
    if (onDateSelect) {
      onDateSelect(event.start);
    }
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      <style>{calendarStyles}</style>

      <div className="rbc-tailwind">
        <Calendar
          localizer={localizer}
          events={events}
          date={current}
          onNavigate={handleNavigate}
          view="month"
          views={["month"]}
          selectable
          onSelectSlot={handleSelectSlot}
          onSelectEvent={handleSelectEvent}
          style={{ height: 380 }}
          components={{
            toolbar: CustomToolbar,
            event: CustomEvent,
          }}
        />
      </div>
    </div>
  );
}