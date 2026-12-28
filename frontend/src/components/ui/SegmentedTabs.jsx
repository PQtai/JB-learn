import React from 'react';

const SIZE_STYLES = {
  xs: {
    track: 'p-0.5 gap-0.5',
    tab: 'h-7 px-2.5 text-xs gap-1',
  },
  sm: {
    track: 'p-1 gap-0.5',
    tab: 'h-8 px-2.5 sm:px-3 text-xs gap-1.5',
  },
  md: {
    track: 'p-1 gap-0.5',
    tab: 'h-8 sm:h-9 px-2.5 sm:px-4 text-xs sm:text-sm gap-1.5',
  },
  lg: {
    track: 'p-1 gap-1',
    tab: 'h-9 sm:h-10 px-3.5 sm:px-5 text-sm gap-2',
  },
};

const VARIANT_STYLES = {
  surface: {
    active: 'bg-white text-sky-700 font-semibold border border-slate-200',
    inactive:
      'text-slate-600 hover:text-slate-900 hover:bg-white/60 font-medium border border-transparent',
  },
  primary: {
    active: 'bg-sky-700 text-primary-contrast font-semibold border border-sky-700',
    inactive:
      'text-slate-600 hover:text-slate-900 hover:bg-white/60 font-medium border border-transparent',
  },
};

/**
 * Pill-shaped segmented switcher shared across study modes, page sub-views, and compact form toggles.
 * Uses Flat UI contrast (slate-100 track with crisp active pill, no shadow).
 */
export default function SegmentedTabs({
  tabs = [],
  activeTab,
  onChange,
  ariaLabel,
  size = 'md',
  variant = 'surface',
  className = '',
  gridMobileColsClass = '',
  gridColsClass = '',
}) {
  const sizeStyle = SIZE_STYLES[size] || SIZE_STYLES.md;
  const variantStyle = VARIANT_STYLES[variant] || VARIANT_STYLES.surface;

  const trackLayoutClass = gridColsClass
    ? `grid ${gridColsClass}`
    : gridMobileColsClass
      ? `grid ${gridMobileColsClass} sm:inline-flex sm:items-center`
      : 'inline-flex items-center max-w-full overflow-x-auto';

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`${trackLayoutClass} ${sizeStyle.track} rounded-full bg-slate-100 border border-slate-200 ${className}`.trim()}
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange?.(tab.id)}
            className={`${sizeStyle.tab} rounded-full inline-flex items-center justify-center whitespace-nowrap cursor-pointer transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sky-700 ${
              isActive ? variantStyle.active : variantStyle.inactive
            }`}
          >
            {Icon && (
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
            <span className="truncate">{tab.label}</span>
            {tab.hasError && !isActive && (
              <span
                className="w-1.5 h-1.5 rounded-full bg-red-600 shrink-0"
                aria-hidden="true"
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
