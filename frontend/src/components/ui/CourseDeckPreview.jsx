import React from 'react';
import Badge from './Badge';
import CourseDeckCard from './CourseDeckCard';
import { getCardTypeLabel } from '../../constants/cards';

const SUBJECT_PREVIEW_THEMES = {
  vocabulary: {
    kana: 'あ',
    bg: 'bg-[var(--color-brand-blue-soft)]',
    kanaBg: 'bg-[var(--color-brand-blue-tile)]',
    border: 'border-[var(--color-brand-blue-border)]',
    ink: 'text-[var(--color-brand-blue-ink)]',
  },
  kanji: {
    kana: '漢',
    bg: 'bg-[var(--color-brand-yellow-soft)]',
    kanaBg: 'bg-[var(--color-brand-yellow-tile)]',
    border: 'border-[var(--color-brand-yellow-border)]',
    ink: 'text-[var(--color-brand-yellow-ink)]',
  },
  grammar: {
    kana: '文',
    bg: 'bg-[var(--color-brand-orange-soft)]',
    kanaBg: 'bg-[var(--color-brand-orange-tile)]',
    border: 'border-[var(--color-brand-orange-border)]',
    ink: 'text-[var(--color-brand-orange-ink)]',
  },
};

/**
 * Common live preview for Course Create/Edit modal reusing CourseDeckCard.
 */
export default function CourseDeckPreview({
  title = '',
  description = '',
  cardType = 'grammar',
  level = 'N3',
  isPublic = true,
  cardCount = 0,
  emptyTitlePlaceholder = '...',
  className = '',
}) {
  const theme =
    SUBJECT_PREVIEW_THEMES[cardType] || SUBJECT_PREVIEW_THEMES.grammar;

  return (
    <div
      className={`rounded-surface border ${theme.border} ${theme.bg} p-2.5 space-y-2 ${className}`.trim()}
    >
      <div className="flex items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2 min-w-0">
          <span
            aria-hidden="true"
            className={`w-7 h-7 rounded-control font-jp text-sm font-bold inline-flex items-center justify-center shrink-0 ${theme.kanaBg} ${theme.ink}`}
          >
            {theme.kana}
          </span>
          <span className={`text-xs font-semibold truncate ${theme.ink}`}>
            {getCardTypeLabel(cardType)}
          </span>
        </div>

        <Badge size="sm" variant="level">
          {level}
        </Badge>
      </div>

      <CourseDeckCard
        preview
        borderClass={theme.border}
        totalCount={cardCount}
        emptyTitlePlaceholder={emptyTitlePlaceholder}
        course={{
          title,
          description,
          card_type: cardType,
          level,
          is_public: isPublic,
        }}
      />
    </div>
  );
}
