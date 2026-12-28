import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowPathIcon } from '@heroicons/react/24/outline';
import Flashcard from './Flashcard';

const TYPE_PREVIEW_THEMES = {
  vocabulary: {
    border: 'border-sky-200',
    headerBg: 'bg-sky-50/90',
    headerBorder: 'border-sky-200/80',
    stackClass: 'border-sky-200 bg-sky-50/50',
  },
  kanji: {
    border: 'border-amber-200',
    headerBg: 'bg-amber-50/90',
    headerBorder: 'border-amber-200/80',
    stackClass: 'border-amber-200 bg-amber-50/50',
  },
  grammar: {
    border: 'border-orange-200',
    headerBg: 'bg-orange-50/90',
    headerBorder: 'border-orange-200/80',
    stackClass: 'border-orange-200 bg-orange-50/50',
  },
};

/**
 * Common interactive flashcard live preview reusing Flashcard (and Card) directly.
 */
export default function FlashcardPreview({
  card,
  cardType = 'vocabulary',
  level = 'N3',
  lesson = '',
  isPublic = true,
  frontText = '',
  reading = '',
  meaning = '',
  conjugation = '',
  usageNotes = '',
  examples = '',
  className = '',
}) {
  const { t } = useTranslation('study');
  const [isFlipped, setIsFlipped] = useState(false);

  const resolvedCard = card || {
    card_type: cardType,
    level,
    lesson,
    is_public: isPublic,
    front_text: frontText,
    meaning,
    conjugation,
    usage_notes: usageNotes,
    examples,
    extra_data: reading ? { reading } : {},
  };

  const resolvedType = resolvedCard.card_type || cardType;
  const theme =
    TYPE_PREVIEW_THEMES[resolvedType] || TYPE_PREVIEW_THEMES.vocabulary;
  const toggleFlip = () => setIsFlipped((prev) => !prev);

  return (
    <div className={`space-y-1.5 ${className}`.trim()}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-slate-600">
          {t('study:cardForm.livePreviewTitle')}
        </span>
        <button
          type="button"
          onClick={toggleFlip}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-700 hover:text-sky-800 transition-colors cursor-pointer"
        >
          <ArrowPathIcon className="w-4 h-4" aria-hidden="true" />
          <span>{t('study:cardForm.flipPreview')}</span>
        </button>
      </div>

      <Flashcard
        card={resolvedCard}
        theme={theme}
        isFlipped={isFlipped}
        onToggleFlip={toggleFlip}
        animate3D
        compact
        showStackLayer
        stackClassName="mx-3 h-1.5"
        sceneClassName="h-[248px] sm:h-[264px]"
        frontEmptyPlaceholder={t('study:cardForm.previewEmptyFront')}
        backEmptyPlaceholder={t('study:cardForm.previewEmptyBack')}
        frontHeaderRight={
          <span className="text-xs font-medium text-slate-500">
            {t('study:cardForm.previewSideFront')}
          </span>
        }
        backHeaderRight={
          <span className="text-xs font-medium text-slate-500">
            {t('study:cardForm.previewSideBack')}
          </span>
        }
        frontHint={
          <span className="text-xs text-slate-400">
            {t('study:cardForm.clickToFlipPreview')}
          </span>
        }
      />
    </div>
  );
}
