import React, { useEffect } from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';

/**
 * Common Flat UI modal shell aligned with GEMINI.md design tokens.
 * Supports optional opacity scrim (`backdrop={true}`, never backdrop-blur) and mobile bottom-sheet sizing.
 */
export default function Modal({
  isOpen,
  onClose,
  title,
  headerContent = null,
  titleId = 'common-modal-title',
  ariaLabel,
  closeAriaLabel = 'Đóng',
  headerActions = null,
  footer = null,
  maxWidthClass = 'max-w-2xl',
  backdrop = true,
  responsiveBottomSheet = false,
  className = '',
  headerClassName = '',
  bodyClassName = 'p-4 space-y-4',
  footerClassName = '',
  children,
}) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (
        event.defaultPrevented ||
        document.querySelector('[data-dropdown-open="true"]')
      ) {
        return;
      }
      if (event.key === 'Escape') {
        onClose?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const containerPadding = responsiveBottomSheet
    ? 'items-end sm:items-center sm:p-4'
    : 'items-center p-3 sm:p-4';
  const panelShape = responsiveBottomSheet
    ? 'rounded-t-surface sm:rounded-surface max-h-[90dvh]'
    : 'rounded-surface max-h-[92vh]';

  return (
    <div
      className={`fixed inset-0 z-50 flex justify-center ${containerPadding} ${
        backdrop ? 'bg-slate-900/40 animate-backdrop-in' : ''
      }`}
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
      aria-labelledby={!ariaLabel && title && !headerContent ? titleId : undefined}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div
        className={`bg-white ${panelShape} border border-slate-200 shadow-sm w-full ${maxWidthClass} flex flex-col overflow-hidden animate-popup-in ${className}`.trim()}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={`px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2.5 shrink-0 ${headerClassName}`.trim()}
        >
          {headerContent ? (
            <div className="min-w-0 flex-1">{headerContent}</div>
          ) : (
            <h2
              id={titleId}
              className="text-sm sm:text-base font-semibold text-slate-900 truncate"
            >
              {title}
            </h2>
          )}

          <div className="flex items-center gap-2 shrink-0 ml-auto">
            {headerActions}
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label={closeAriaLabel}
                className="w-9 h-9 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sky-700"
              >
                <XMarkIcon className="w-5 h-5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        <div className={`flex-1 overflow-y-auto min-h-0 ${bodyClassName}`}>
          {children}
        </div>

        {footer && (
          <div
            className={`px-4 py-3 border-t border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3 shrink-0 ${footerClassName}`.trim()}
          >
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
