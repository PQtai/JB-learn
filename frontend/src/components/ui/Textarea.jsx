import React, { forwardRef } from 'react';

const VARIANT_CLASSES = {
  default: 'border-slate-200 bg-white hover:border-slate-300 focus:border-sky-700',
  surface:
    'border-slate-200 bg-slate-100/70 hover:border-slate-300 focus:border-sky-700 focus:bg-slate-100/70',
};

const INVALID_CLASS =
  'border-red-400 bg-red-50/40 focus:border-red-600 focus-visible:outline-red-600';

/**
 * Common Flat UI Textarea component supporting white default and fixed non-white surface backgrounds.
 */
const Textarea = forwardRef(function Textarea(
  {
    variant = 'default',
    invalid = false,
    className = '',
    rows = 3,
    ...props
  },
  ref
) {
  const stateCls = invalid
    ? INVALID_CLASS
    : `${VARIANT_CLASSES[variant] || VARIANT_CLASSES.default} focus-visible:outline-sky-700`;

  return (
    <textarea
      ref={ref}
      rows={rows}
      aria-invalid={invalid || undefined}
      className={`w-full px-3.5 py-2.5 rounded-control border text-slate-900 text-sm transition-colors duration-150 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-1 disabled:opacity-50 disabled:cursor-not-allowed ${stateCls} ${className}`.trim()}
      {...props}
    />
  );
});

export default Textarea;
