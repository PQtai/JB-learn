import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CheckCircleIcon, PlayIcon } from '@heroicons/react/24/outline';
import Card from './Card';
import Badge from './Badge';
import Input from './Input';
import { extractYouTubeId } from '../../constants/cards';

const COVER_THEMES = {
  N5: 'bg-[var(--color-brand-mint-soft)] text-[var(--color-brand-mint-ink)]',
  N4: 'bg-[var(--color-brand-blue-soft)] text-[var(--color-brand-blue-ink)]',
  N3: 'bg-[var(--color-brand-blue-soft)] text-[var(--color-brand-blue-ink)]',
  N2: 'bg-[var(--color-brand-violet-soft)] text-[var(--color-brand-violet-ink)]',
  N1: 'bg-[var(--color-brand-orange-soft)] text-[var(--color-brand-orange-ink)]',
};

function formatDuration(seconds) {
  if (!seconds || Number.isNaN(seconds)) return '';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

/**
 * Common live video preview card with editable title, automatic YouTube thumbnail, and pastel fallback cover.
 */
export default function ShadowingVideoPreview({
  title = '',
  onTitleChange,
  titleInvalid = false,
  youtubeUrl = '',
  youtubeId = '',
  level = 'N3',
  topicLabel = '',
  isPublic = true,
  durationSeconds = 0,
  extracted = false,
  segmentsCount = 0,
  exercisesCount = 0,
  manualMode = false,
  className = '',
}) {
  const { t } = useTranslation(['shadowing', 'study']);
  const [failedThumbUrl, setFailedThumbUrl] = useState('');

  const resolvedYoutubeId = youtubeId || extractYouTubeId(youtubeUrl);
  const thumbnailUrl = resolvedYoutubeId
    ? `https://img.youtube.com/vi/${resolvedYoutubeId}/hqdefault.jpg`
    : '';
  const showThumb = Boolean(thumbnailUrl && failedThumbUrl !== thumbnailUrl);
  const coverTone = COVER_THEMES[level] || COVER_THEMES.N3;
  const formattedDuration = formatDuration(durationSeconds);

  return (
    <Card className={`p-3.5 bg-slate-50/70 space-y-2.5 ${className}`.trim()}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-slate-600">
          {t('shadowing:addVideoModal.previewTitle')}
        </span>

        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 tabular-nums">
          {extracted && (
            <CheckCircleIcon
              className="w-4 h-4 text-emerald-600 shrink-0"
              aria-hidden="true"
            />
          )}
          <span>
            {extracted
              ? t('shadowing:addVideoModal.extractedSummary', {
                  segments: segmentsCount,
                  exercises: exercisesCount,
                })
              : manualMode
                ? t('shadowing:addVideoModal.previewManualMode')
                : t('shadowing:addVideoModal.previewNotExtracted')}
          </span>
        </span>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 items-start">
        <div
          className={`relative w-full sm:w-44 aspect-video rounded-control border border-slate-200 overflow-hidden shrink-0 flex flex-col items-center justify-center text-center p-2.5 ${
            showThumb ? 'bg-slate-900' : coverTone
          }`}
        >
          {showThumb ? (
            <img
              src={thumbnailUrl}
              alt={title || t('shadowing:addVideoModal.previewTitle')}
              onError={() => setFailedThumbUrl(thumbnailUrl)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="flex flex-col items-center justify-center gap-1 min-w-0 w-full">
              <PlayIcon className="w-5 h-5 opacity-70" aria-hidden="true" />
              <p className="font-jp text-xs font-semibold line-clamp-2 leading-snug">
                {title.trim() || t('shadowing:addVideoModal.titlePlaceholder')}
              </p>
              <span className="text-[11px] opacity-80 truncate max-w-full">
                {[level, topicLabel].filter(Boolean).join(' · ')}
              </span>
            </div>
          )}

          {formattedDuration && (
            <span className="absolute bottom-1.5 right-1.5 bg-slate-900/85 text-white text-[11px] px-1.5 py-0.5 rounded-badge font-medium tabular-nums">
              {formattedDuration}
            </span>
          )}
        </div>

        <div className="flex-1 w-full min-w-0 space-y-2">
          <div>
            <label
              htmlFor="video-title-input"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              {t('shadowing:addVideoModal.titleLabel')}
              <span className="text-red-600 ml-0.5" aria-hidden="true">
                *
              </span>
            </label>
            <Input
              id="video-title-input"
              value={title}
              invalid={titleInvalid}
              onChange={(e) => onTitleChange?.(e.target.value)}
              placeholder={t('shadowing:addVideoModal.titlePlaceholder')}
            />
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <Badge size="sm" variant="level">
              {level}
            </Badge>
            {topicLabel && (
              <Badge size="sm" variant="secondary">
                {topicLabel}
              </Badge>
            )}
            {!isPublic && (
              <Badge size="sm" variant="private">
                {t('shadowing:addVideoModal.privateOption')}
              </Badge>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}
