import { useEffect } from 'react';

function getSafeStorage() {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function readFormDraft(storageKey) {
  if (!storageKey) return null;
  const storage = getSafeStorage();
  if (!storage) return null;

  try {
    const raw = storage.getItem(storageKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !parsed.data || typeof parsed.data !== 'object') {
      return null;
    }
    return parsed.data;
  } catch {
    return null;
  }
}

export function writeFormDraft(storageKey, data) {
  if (!storageKey || !data || typeof data !== 'object') return false;
  const storage = getSafeStorage();
  if (!storage) return false;

  try {
    storage.setItem(
      storageKey,
      JSON.stringify({
        updatedAt: Date.now(),
        data,
      })
    );
    return true;
  } catch {
    return false;
  }
}

export function clearFormDraft(storageKey) {
  if (!storageKey) return;
  const storage = getSafeStorage();
  if (!storage) return;

  try {
    storage.removeItem(storageKey);
  } catch {
    // Ignore storage removal errors
  }
}

/**
 * Persists in-progress form state to localStorage and clears it when empty or submitted.
 */
export function useFormDraft({
  storageKey,
  value,
  enabled = true,
  shouldPersist = true,
}) {
  useEffect(() => {
    if (!enabled || !storageKey) return;
    if (shouldPersist) {
      writeFormDraft(storageKey, value);
    } else {
      clearFormDraft(storageKey);
    }
  }, [storageKey, value, enabled, shouldPersist]);
}
