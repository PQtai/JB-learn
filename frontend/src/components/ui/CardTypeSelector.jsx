import React from 'react';
import { useTranslation } from 'react-i18next';

const DEFAULT_CARD_TYPE_ITEMS = [
  {
    id: 'vocabulary',
    glyph: 'あ',
    labelKey: 'study:types.VOCAB',
    activeCard:
      'bg-[var(--color-brand-blue-soft)] border-[var(--color-brand-blue)] text-[var(--color-brand-blue-ink)]',
    inactiveCard:
      'bg-[var(--color-brand-blue-soft)]/55 border-[var(--color-brand-blue-border)] text-[var(--color-brand-blue-ink)] hover:bg-[var(--color-brand-blue-soft)]',
    activeTile: 'bg-[var(--color-brand-blue)] text-white',
    inactiveTile:
      'bg-[var(--color-brand-blue-tile)] text-[var(--color-brand-blue-ink)]',
  },
  {
    id: 'kanji',
    glyph: '漢',
    labelKey: 'study:types.KANJI',
    activeCard:
      'bg-[var(--color-brand-yellow-soft)] border-amber-500 text-[var(--color-brand-yellow-ink)]',
    inactiveCard:
      'bg-[var(--color-brand-yellow-soft)]/55 border-[var(--color-brand-yellow-border)] text-[var(--color-brand-yellow-ink)] hover:bg-[var(--color-brand-yellow-soft)]',
    activeTile: 'bg-amber-500 text-white',
    inactiveTile:
      'bg-[var(--color-brand-yellow-tile)] text-[var(--color-brand-yellow-ink)]',
  },
  {
    id: 'grammar',
    glyph: '文',
    labelKey: 'study:types.GRAMMAR',
    activeCard:
      'bg-[var(--color-brand-orange-soft)] border-orange-400 text-[var(--color-brand-orange-ink)]',
    inactiveCard:
      'bg-[var(--color-brand-orange-soft)]/55 border-[var(--color-brand-orange-border)] text-[var(--color-brand-orange-ink)] hover:bg-[var(--color-brand-orange-soft)]',
    activeTile: 'bg-orange-500 text-white',
    inactiveTile:
      'bg-[var(--color-brand-orange-tile)] text-[var(--color-brand-orange-ink)]',
  },
];

const SIZE_CLASSES = {
  sm: {
    card: 'p-2 gap-2',
    tile: 'w-7 h-7 text-xs',
    label: 'text-xs',
  },
  md: {
    card: 'p-2.5 sm:p-3 gap-2.5',
    tile: 'w-8 h-8 text-sm',
    label: 'text-xs sm:text-sm',
  },
};

/**
 * Common Flat UI card-type radio selector (Vocabulary / Kanji / Grammar).
 */
export default function CardTypeSelector({
  value,
  onChange,
  options = DEFAULT_CARD_TYPE_ITEMS,
  size = 'md',
  ariaLabel,
  disabled = false,
  className = '',
}) {
  const { t } = useTranslation('study');
  const sizeCls = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel || t('study:cardForm.categoryLabel')}
      className={`grid grid-cols-3 gap-2 sm:gap-2.5 ${className}`.trim()}
    >
      {options.map((item) => {
        const isActive = value === item.id;
        const label = item.label || (item.labelKey ? t(item.labelKey) : item.id);
        return (
          <button
            key={item.id}
            type="button"
            role="radio"
            aria-checked={isActive}
            disabled={disabled}
            onClick={() => onChange?.(item.id)}
            className={`${sizeCls.card} rounded-surface border text-left flex items-center transition-colors duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sky-700 ${
              isActive
                ? item.activeCard
                : item.inactiveCard ||
                  'bg-slate-50/70 border-slate-200 hover:border-slate-300 text-slate-700'
            }`}
          >
            {item.glyph && (
              <span
                aria-hidden="true"
                className={`${sizeCls.tile} rounded-control font-jp font-bold flex items-center justify-center shrink-0 transition-colors duration-150 ${
                  isActive
                    ? item.activeTile
                    : item.inactiveTile || 'bg-slate-200/70 text-slate-600'
                }`}
              >
                {item.glyph}
              </span>
            )}
            <span className={`${sizeCls.label} font-semibold leading-tight truncate`}>
              {label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
