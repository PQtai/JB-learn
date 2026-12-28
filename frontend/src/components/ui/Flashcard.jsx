import React from 'react';
import { useTranslation } from 'react-i18next';
import Card from './Card';
import Badge from './Badge';
import RubyText from './RubyText';
import GrammarExample from './GrammarExample';
import {
  getCardTypeLabel,
  parseExamples,
  extractCardFields,
} from '../../constants/cards';

const DEFAULT_THEME = {
  border: 'border-slate-200 hover:border-slate-300',
  headerBg: 'bg-slate-50/90',
  headerBorder: 'border-slate-200',
  stackClass: 'border-slate-200 bg-slate-50/70',
};

/**
 * Shared study flashcard built on top of Card, RubyText, Badge, and GrammarExample.
 * Supports full 3D-flip study mode (FlashcardView) and compact live preview (FlashcardPreview).
 */
export default function Flashcard({
  card,
  theme = DEFAULT_THEME,
  isFlipped = false,
  onToggleFlip,
  suppressFlipTransition = false,
  slideAnimClass = '',
  animate3D = true,
  compact = false,
  showStackLayer = false,
  stackClassName = 'mx-4 h-2',
  extraBadges = null,
  headerRight = null,
  frontHeaderRight = null,
  backHeaderRight = null,
  frontHint = null,
  backAudioControl = null,
  backFooter = null,
  frontEmptyPlaceholder = '...',
  backEmptyPlaceholder = '...',
  sceneClassName = '',
}) {
  const { t } = useTranslation('study');
  const safeCard = card || {};
  const cardFields = extractCardFields(safeCard);
  const frontText = cardFields.rawFront;
  const reading = cardFields.reading;
  const isKanjiCard = safeCard.card_type === 'kanji';
  const examples = parseExamples(safeCard.examples);

  const renderCardHeader = (faceRight) => (
    <div
      className={`${
        compact ? 'px-3.5 py-2' : 'px-4 py-2.5 sm:px-5 sm:py-3'
      } border-b ${theme.headerBg} ${theme.headerBorder} flex items-center justify-between gap-2 flex-wrap shrink-0`}
    >
      <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
        <Badge size={compact ? 'sm' : 'md'} variant="lesson">
          {safeCard.lesson || t('study:flashcard.generalLesson')}
        </Badge>
        {safeCard.level && (
          <Badge size={compact ? 'sm' : 'md'} variant="level">
            {safeCard.level}
          </Badge>
        )}
        {safeCard.card_type && getCardTypeLabel(safeCard.card_type) && (
          <Badge size={compact ? 'sm' : 'md'} variant={safeCard.card_type}>
            {getCardTypeLabel(safeCard.card_type)}
          </Badge>
        )}
        {extraBadges}
        {safeCard.is_public === false && (
          <Badge size={compact ? 'sm' : 'md'} variant="private">
            {t('study:flashcard.privateBadge')}
          </Badge>
        )}
      </div>

      {faceRight && (
        <div
          className="inline-flex items-center gap-1.5 shrink-0"
          onClick={(e) => e.stopPropagation()}
        >
          {faceRight}
        </div>
      )}
    </div>
  );

  const renderFrontBody = () => (
    <div
      className={`flex-1 min-h-0 overflow-y-auto flex flex-col items-center justify-center text-center ${
        compact ? 'p-4 sm:p-5 gap-2.5 min-h-[136px]' : 'p-5 sm:p-8 gap-3.5'
      }`}
    >
      {frontText ? (
        isKanjiCard ? (
          <div
            className={`${
              compact ? 'text-4xl sm:text-5xl' : 'text-5xl sm:text-6xl'
            } font-bold text-slate-900 leading-tight font-jp break-words`}
          >
            {frontText}
          </div>
        ) : (
          <>
            <div
              className={`${
                compact ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-4xl'
              } font-bold text-slate-900 leading-tight break-words`}
            >
              <RubyText text={frontText} reading={reading} />
            </div>

            {safeCard.conjugation && safeCard.card_type !== 'vocabulary' && (
              <div className="inline-block bg-slate-50 border border-slate-200 px-4 py-1.5 rounded-control text-sky-800 text-sm sm:text-base font-medium font-jp">
                {safeCard.conjugation}
              </div>
            )}
          </>
        )
      ) : (
        <p className="text-base font-medium text-slate-300">
          {frontEmptyPlaceholder}
        </p>
      )}

      {frontHint}
    </div>
  );

  const renderBackBody = () => (
    <div
      className={`flex-1 min-h-0 overflow-y-auto flex flex-col ${
        compact
          ? 'px-4 py-3.5 min-h-[136px]'
          : 'px-4 py-3 sm:px-6 sm:py-4'
      }`}
    >
      <div
        className={`w-full max-w-2xl mx-auto my-auto flex flex-col items-center text-center ${
          compact ? 'gap-2.5 py-0.5' : 'gap-3 sm:gap-3.5 py-1'
        }`}
      >
        {frontText && (
          <div
            className={`${
              compact ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl'
            } font-bold text-slate-900 leading-tight font-jp break-words`}
          >
            <RubyText text={frontText} reading={reading} />
          </div>
        )}

        {(safeCard.conjugation || backAudioControl) && (
          <div className="flex items-center justify-center gap-2.5 flex-wrap">
            {safeCard.conjugation && (
              <div className="inline-flex items-center bg-slate-50 border border-slate-200 px-3.5 py-1.5 rounded-control text-sky-800 text-sm font-medium font-jp">
                {safeCard.conjugation}
              </div>
            )}
            {backAudioControl}
          </div>
        )}

        <div
          className={`w-full bg-sky-50 border border-sky-200 rounded-surface ${
            compact
              ? 'px-3.5 py-2.5 text-sm sm:text-base'
              : 'px-4 py-3 sm:px-5 sm:py-3.5 text-base sm:text-lg'
          } text-sky-900 font-semibold text-center`}
        >
          {safeCard.meaning || (
            <span className="text-slate-400 font-normal">
              {backEmptyPlaceholder}
            </span>
          )}
        </div>

        {safeCard.usage_notes && (
          <div
            className={`w-full bg-slate-50 border border-slate-200 rounded-surface ${
              compact ? 'p-2.5 text-xs' : 'p-3 sm:p-3.5 text-sm'
            } text-slate-700 text-center`}
          >
            <span className="block text-xs font-medium text-slate-500 mb-1">
              {isKanjiCard
                ? t('study:flashcard.kanjiDetailsHeading')
                : t('study:flashcard.usageNotesHeading')}
            </span>
            <div className="leading-relaxed">{safeCard.usage_notes}</div>
          </div>
        )}

        {examples.length > 0 && (
          <div
            className="w-full flex flex-col gap-2 text-left"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="block text-xs font-medium text-slate-500 text-center tabular-nums">
              {t('study:flashcard.examplesCount', { count: examples.length })}
            </span>
            <div className="flex flex-col gap-2">
              {examples.map((ex, idx) => (
                <GrammarExample key={idx} example={ex} index={idx} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const handleKeyDown = (e) => {
    if (!onToggleFlip) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onToggleFlip();
    }
  };

  return (
    <div className="flex-1 sm:flex-none flex flex-col w-full">
      {animate3D ? (
        <div
          role="button"
          tabIndex={0}
          aria-label={
            isFlipped
              ? t('study:flashcard.backAria', { frontText })
              : t('study:flashcard.frontAria', { frontText })
          }
          onClick={onToggleFlip}
          onKeyDown={handleKeyDown}
          className={`flashcard-scene relative w-full flex flex-col cursor-pointer select-none rounded-surface focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sky-700 ${slideAnimClass} ${sceneClassName}`.trim()}
        >
          <div
            className={`flashcard-inner absolute inset-0 w-full h-full min-h-0 ${
              isFlipped ? 'is-flipped' : ''
            } ${suppressFlipTransition ? 'no-flip-transition' : ''}`}
          >
            <Card
              aria-hidden={isFlipped}
              className={`flashcard-face w-full h-full min-h-0 max-h-full overflow-hidden p-0 flex flex-col justify-between bg-white ${theme.border} transition-colors duration-150 ${
                isFlipped ? 'pointer-events-none' : ''
              }`}
            >
              {renderCardHeader(frontHeaderRight ?? headerRight)}
              {renderFrontBody()}
            </Card>

            <Card
              aria-hidden={!isFlipped}
              className={`flashcard-face flashcard-face-back w-full h-full min-h-0 max-h-full overflow-hidden p-0 flex flex-col justify-between bg-white ${theme.border} transition-colors duration-150 ${
                !isFlipped ? 'pointer-events-none' : ''
              }`}
            >
              {renderCardHeader(backHeaderRight ?? headerRight)}
              {renderBackBody()}
              {backFooter && (
                <div className="px-4 pb-3 sm:px-5 sm:pb-4 shrink-0">
                  {backFooter}
                </div>
              )}
            </Card>
          </div>
        </div>
      ) : (
        <Card
          role="button"
          tabIndex={0}
          aria-label={
            isFlipped
              ? t('study:flashcard.backAria', { frontText })
              : t('study:flashcard.frontAria', { frontText })
          }
          onClick={onToggleFlip}
          onKeyDown={handleKeyDown}
          className={`w-full overflow-hidden p-0 flex flex-col justify-between bg-white cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sky-700 ${theme.border} transition-colors duration-150 ${sceneClassName}`.trim()}
        >
          {renderCardHeader(
            isFlipped
              ? (backHeaderRight ?? headerRight)
              : (frontHeaderRight ?? headerRight)
          )}
          {isFlipped ? renderBackBody() : renderFrontBody()}
          {isFlipped && backFooter && (
            <div className="px-4 pb-3 sm:px-5 sm:pb-4 shrink-0">
              {backFooter}
            </div>
          )}
        </Card>
      )}

      {showStackLayer && (
        <div
          className={`${stackClassName} rounded-b-surface border border-t-0 ${theme.stackClass} transition-colors duration-150`}
          aria-hidden="true"
        />
      )}
    </div>
  );
}
