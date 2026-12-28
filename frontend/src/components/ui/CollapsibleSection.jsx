import React from 'react';
import { ChevronDownIcon, ChevronUpIcon } from '@heroicons/react/24/outline';

/**
 * Common Flat UI collapsible container for optional / secondary form details.
 */
export default function CollapsibleSection({
  title,
  expanded = false,
  onToggle,
  hasIndicator = false,
  className = '',
  children,
}) {
  return (
    <div
      className={`rounded-surface border border-slate-200 bg-slate-50/70 overflow-hidden ${className}`.trim()}
    >
      <button
        type="button"
        aria-expanded={expanded}
        onClick={onToggle}
        className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-100/70 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sky-700"
      >
        <span className="flex items-center gap-2">
          <span>{title}</span>
          {!expanded && hasIndicator && (
            <span
              className="w-1.5 h-1.5 rounded-full bg-sky-600"
              aria-hidden="true"
            />
          )}
        </span>
        {expanded ? (
          <ChevronUpIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
        ) : (
          <ChevronDownIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
        )}
      </button>

      {expanded && (
        <div className="px-3.5 pb-3.5 pt-2.5 border-t border-slate-200 bg-white">
          {children}
        </div>
      )}
    </div>
  );
}
