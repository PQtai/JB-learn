import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  CalendarDaysIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ClockIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';

const DEFAULT_LABELS = {
  placeholder: 'dd/mm/yyyy hh:mm',
  today: 'Today',
  clear: 'Clear',
  done: 'Done',
  time: 'Time',
  prevMonth: 'Previous month',
  nextMonth: 'Next month',
  close: 'Close',
  monthNames: [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ],
  weekdays: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'],
};

function pad(n) {
  return String(n).padStart(2, '0');
}

function parseDateValue(value) {
  if (!value) return null;
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

function toLocalDateTimeString(date) {
  if (!date || Number.isNaN(date.getTime())) return '';
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function formatDisplay(date) {
  if (!date || Number.isNaN(date.getTime())) return '';
  return `${pad(date.getDate())}/${pad(
    date.getMonth() + 1
  )}/${date.getFullYear()} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function isSameDay(a, b) {
  return (
    Boolean(a && b) &&
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function buildMonthGrid(year, month) {
  const firstDay = new Date(year, month, 1);
  // Convert JS Sunday=0..Saturday=6 into Monday=0..Sunday=6
  const startOffset = (firstDay.getDay() + 6) % 7;
  const gridStart = new Date(year, month, 1 - startOffset);

  const cells = [];
  for (let i = 0; i < 42; i += 1) {
    const cellDate = new Date(
      gridStart.getFullYear(),
      gridStart.getMonth(),
      gridStart.getDate() + i
    );
    cells.push({
      date: cellDate,
      inCurrentMonth: cellDate.getMonth() === month,
    });
  }
  return cells;
}

/**
 * Library-ready Flat UI DateTimePicker (zero external datepicker dependencies).
 * Accepts `value` as local `YYYY-MM-DDTHH:mm` string, ISO string, or Date object.
 * Emits `onChange(localDateTimeString)` (or `''` when cleared).
 */
export default function DateTimePicker({
  id,
  value,
  onChange,
  placeholder,
  disabled = false,
  className = '',
  labels: customLabels,
  presets = [],
  ariaLabel,
}) {
  const labels = useMemo(
    () => ({ ...DEFAULT_LABELS, ...(customLabels || {}) }),
    [customLabels]
  );

  const selectedDate = useMemo(() => parseDateValue(value), [value]);
  const [isOpen, setIsOpen] = useState(false);
  const [viewYear, setViewYear] = useState(() =>
    (selectedDate || new Date()).getFullYear()
  );
  const [viewMonth, setViewMonth] = useState(() =>
    (selectedDate || new Date()).getMonth()
  );

  const containerRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handlePointerDown = (event) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const monthCells = useMemo(
    () => buildMonthGrid(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  const today = useMemo(() => new Date(), []);
  const hours = selectedDate ? selectedDate.getHours() : 23;
  const minutes = selectedDate ? selectedDate.getMinutes() : 59;

  const openPicker = () => {
    if (disabled) return;
    const anchor = selectedDate || new Date();
    setViewYear(anchor.getFullYear());
    setViewMonth(anchor.getMonth());
    setIsOpen((prev) => !prev);
  };

  const shiftMonth = (delta) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const emitDate = (nextDate) => {
    onChange?.(nextDate ? toLocalDateTimeString(nextDate) : '');
  };

  const handleSelectDay = (dayDate) => {
    const next = new Date(
      dayDate.getFullYear(),
      dayDate.getMonth(),
      dayDate.getDate(),
      hours,
      minutes,
      0,
      0
    );
    emitDate(next);
  };

  const handleTimeChange = (nextHour, nextMinute) => {
    const base = selectedDate || new Date(viewYear, viewMonth, today.getDate());
    const safeHour = Math.max(0, Math.min(23, Number(nextHour) || 0));
    const safeMinute = Math.max(0, Math.min(59, Number(nextMinute) || 0));
    const next = new Date(
      base.getFullYear(),
      base.getMonth(),
      base.getDate(),
      safeHour,
      safeMinute,
      0,
      0
    );
    emitDate(next);
  };

  const handlePreset = (offsetHours) => {
    const target = new Date();
    target.setHours(target.getHours() + offsetHours, target.getMinutes(), 0, 0);
    setViewYear(target.getFullYear());
    setViewMonth(target.getMonth());
    emitDate(target);
  };

  const handleSelectToday = () => {
    const now = new Date();
    now.setSeconds(0, 0);
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    emitDate(now);
  };

  const displayText = selectedDate ? formatDisplay(selectedDate) : '';
  const monthLabel = `${labels.monthNames[viewMonth]} ${viewYear}`;

  return (
    <div
      ref={containerRef}
      data-dropdown-open={isOpen ? 'true' : undefined}
      className={`relative w-full ${className}`.trim()}
    >
      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-label={ariaLabel || placeholder || labels.placeholder}
        onClick={openPicker}
        className="w-full min-h-10 px-3.5 py-2 rounded-control border border-slate-200 bg-white hover:border-slate-300 focus:border-sky-700 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sky-700 text-sm flex items-center justify-between gap-2 transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <span
          className={`truncate tabular-nums ${
            displayText ? 'text-slate-900' : 'text-slate-400'
          }`}
        >
          {displayText || placeholder || labels.placeholder}
        </span>
        <CalendarDaysIcon
          className="w-4 h-4 text-slate-500 shrink-0"
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <>
          {/* Mobile backdrop */}
          <div
            className="sm:hidden fixed inset-0 z-50 bg-slate-900/40 animate-backdrop-in"
            onClick={() => setIsOpen(false)}
          />

          {/* Popover (desktop) / Bottom Sheet (mobile) */}
          <div
            role="dialog"
            aria-label={monthLabel}
            className="fixed inset-x-0 bottom-0 z-50 rounded-t-surface border border-slate-200 bg-white shadow-sm p-3.5 sm:absolute sm:inset-x-auto sm:bottom-auto sm:left-0 sm:top-full sm:mt-1.5 sm:w-[296px] sm:rounded-surface"
          >
            {/* Mobile grab bar */}
            <div className="sm:hidden flex justify-center pb-2">
              <div className="w-10 h-1 rounded-full bg-slate-200" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between gap-2 pb-2.5">
              <span className="text-sm font-semibold text-slate-900 tabular-nums">
                {monthLabel}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => shiftMonth(-1)}
                  aria-label={labels.prevMonth}
                  className="w-7 h-7 rounded-full border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 flex items-center justify-center transition-colors duration-150"
                >
                  <ChevronLeftIcon className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => shiftMonth(1)}
                  aria-label={labels.nextMonth}
                  className="w-7 h-7 rounded-full border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 flex items-center justify-center transition-colors duration-150"
                >
                  <ChevronRightIcon className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label={labels.close}
                  className="sm:hidden w-7 h-7 rounded-full border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 flex items-center justify-center"
                >
                  <XMarkIcon className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Quick Presets */}
            {presets.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pb-2.5">
                {presets.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => handlePreset(preset.offsetHours)}
                    className="h-6 px-2.5 rounded-full border border-slate-200 bg-slate-50 hover:bg-sky-50 hover:border-sky-200 hover:text-sky-700 text-[11px] font-medium text-slate-700 transition-colors duration-150"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            )}

            {/* Weekdays */}
            <div className="grid grid-cols-7 gap-0.5 pb-1">
              {labels.weekdays.map((wd) => (
                <div
                  key={wd}
                  className="text-center text-[11px] font-medium text-slate-500 py-1"
                >
                  {wd}
                </div>
              ))}
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-0.5">
              {monthCells.map(({ date, inCurrentMonth }) => {
                const isSelected = isSameDay(date, selectedDate);
                const isTodayCell = isSameDay(date, today);
                let cellCls =
                  'h-8 w-full rounded-control text-xs font-medium tabular-nums transition-colors duration-150 ';
                if (isSelected) {
                  cellCls += 'bg-sky-700 text-white border border-sky-700';
                } else if (isTodayCell) {
                  cellCls +=
                    'bg-sky-50 text-sky-700 border border-sky-200 hover:bg-sky-100';
                } else if (inCurrentMonth) {
                  cellCls +=
                    'text-slate-800 border border-transparent hover:bg-slate-100';
                } else {
                  cellCls +=
                    'text-slate-400 border border-transparent hover:bg-slate-50';
                }

                return (
                  <button
                    key={date.toISOString()}
                    type="button"
                    onClick={() => handleSelectDay(date)}
                    className={cellCls}
                  >
                    {date.getDate()}
                  </button>
                );
              })}
            </div>

            {/* Time Selector (24h compact) */}
            <div className="mt-2.5 pt-2.5 border-t border-slate-200 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                <ClockIcon className="w-4 h-4 text-slate-500" aria-hidden="true" />
                <span>{labels.time}</span>
              </div>
              <div className="flex items-center gap-1">
                <select
                  aria-label="Hour"
                  value={hours}
                  onChange={(e) => handleTimeChange(e.target.value, minutes)}
                  className="h-8 px-2 rounded-control border border-slate-200 bg-white text-xs font-medium text-slate-900 tabular-nums focus:border-sky-700 focus:outline-none"
                >
                  {Array.from({ length: 24 }, (_, h) => (
                    <option key={h} value={h}>
                      {pad(h)}
                    </option>
                  ))}
                </select>
                <span className="text-xs font-semibold text-slate-500">:</span>
                <select
                  aria-label="Minute"
                  value={minutes}
                  onChange={(e) => handleTimeChange(hours, e.target.value)}
                  className="h-8 px-2 rounded-control border border-slate-200 bg-white text-xs font-medium text-slate-900 tabular-nums focus:border-sky-700 focus:outline-none"
                >
                  {Array.from({ length: 60 }, (_, m) => (
                    <option key={m} value={m}>
                      {pad(m)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Footer */}
            <div className="mt-2.5 pt-2.5 border-t border-slate-200 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => emitDate(null)}
                  className="text-xs font-medium text-slate-600 hover:text-slate-900 px-2 py-1 rounded-full hover:bg-slate-100 transition-colors duration-150"
                >
                  {labels.clear}
                </button>
                <button
                  type="button"
                  onClick={handleSelectToday}
                  className="text-xs font-medium text-sky-700 hover:text-sky-800 px-2 py-1 rounded-full hover:bg-sky-50 transition-colors duration-150"
                >
                  {labels.today}
                </button>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="h-7 px-3 rounded-full border border-sky-700 bg-sky-700 text-white hover:bg-sky-800 text-xs font-medium transition-colors duration-150"
              >
                {labels.done}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
