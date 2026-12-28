import React from 'react';

const SIZE_CLASSES = {
  xs: 'h-7 px-2.5 text-xs',
  sm: 'h-8 px-3 text-xs',
  md: 'h-9 px-3.5 text-xs sm:text-sm',
};

/**
 * Common Flat UI wrap-friendly pill radio group for multi-option categories (JLPT levels, topics).
 */
export default function PillRadioGroup({
  options = [],
  value,
  onChange,
  ariaLabel,
  size = 'sm',
  disabled = false,
  className = '',
}) {
  const sizeCls = SIZE_CLASSES[size] || SIZE_CLASSES.sm;

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={`flex flex-wrap items-center gap-1.5 ${className}`.trim()}
    >
      {options.map((opt) => {
        const optionValue = typeof opt === 'object' ? opt.value : opt;
        const optionLabel = typeof opt === 'object' ? opt.label : opt;
        const activeClass =
          (typeof opt === 'object' && opt.activeClassName) ||
          'bg-sky-700 text-primary-contrast border-sky-700 font-semibold';
        const inactiveClass =
          (typeof opt === 'object' && opt.inactiveClassName) ||
          'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200/70 hover:text-slate-900 font-medium';
        const isActive = String(value ?? '') === String(optionValue ?? '');

        return (
          <button
            key={String(optionValue)}
            type="button"
            role="radio"
            aria-checked={isActive}
            disabled={disabled}
            onClick={() => onChange?.(optionValue)}
            className={`${sizeCls} rounded-full border inline-flex items-center justify-center whitespace-nowrap transition-colors duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sky-700 ${
              isActive ? activeClass : inactiveClass
            }`}
          >
            {optionLabel}
          </button>
        );
      })}
    </div>
  );
}
