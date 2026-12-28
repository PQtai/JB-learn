import React from 'react';

/**
 * Common Flat UI card radio selector (single concise label per card, no decorative subtitles).
 */
export default function RadioCardGroup({
  options = [],
  value,
  onChange,
  ariaLabel,
  columnsClass = 'grid-cols-1 sm:grid-cols-2',
  disabled = false,
  className = '',
}) {
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={`grid ${columnsClass} gap-2.5 ${className}`.trim()}
    >
      {options.map((opt) => {
        const isActive = String(value ?? '') === String(opt.value ?? '');
        return (
          <button
            key={String(opt.value)}
            type="button"
            role="radio"
            aria-checked={isActive}
            disabled={disabled}
            onClick={() => onChange?.(opt.value)}
            className={`px-3.5 py-2.5 rounded-surface border text-left flex items-center gap-2.5 transition-colors duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sky-700 ${
              isActive
                ? 'bg-sky-50/70 border-sky-700 text-slate-900'
                : 'bg-white border-slate-200 hover:border-slate-300 text-slate-700'
            }`}
          >
            <span
              aria-hidden="true"
              className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                isActive ? 'border-sky-700' : 'border-slate-300'
              }`}
            >
              {isActive && (
                <span className="w-2 h-2 rounded-full bg-sky-700" />
              )}
            </span>
            <span className="text-xs sm:text-sm font-medium truncate">
              {opt.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
