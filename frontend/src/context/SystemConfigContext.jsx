import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { fetchPublicSystemConfig } from '../services/adminApi';
import {
  DEFAULT_PRIMARY_COLOR,
  DEFAULT_BACKGROUND_COLOR,
  SEASON_THEME_STORAGE_KEY,
  AUTO_SEASON_STORAGE_KEY,
  SEASONAL_EFFECTS_STORAGE_KEY,
  applyAppTheme,
  getCachedAppearance,
  normalizeHexColor,
} from '../utils/themeColor';
import {
  SEASON_THEME_IDS,
  SEASONAL_THEMES,
  resolveEffectiveSeason,
} from '../utils/seasonalThemes';
import { useAuth } from './useAuth';
import { SystemConfigContext } from './useSystemConfig';

function writeAppearanceMetaCache(seasonTheme, autoSeasonEnabled, seasonalEffectsEnabled) {
  if (typeof window === 'undefined') return;
  try {
    if (seasonTheme === 'default') {
      window.localStorage.removeItem(SEASON_THEME_STORAGE_KEY);
    } else {
      window.localStorage.setItem(SEASON_THEME_STORAGE_KEY, seasonTheme);
    }
    if (!autoSeasonEnabled) {
      window.localStorage.removeItem(AUTO_SEASON_STORAGE_KEY);
    } else {
      window.localStorage.setItem(AUTO_SEASON_STORAGE_KEY, 'true');
    }
    if (seasonalEffectsEnabled) {
      window.localStorage.removeItem(SEASONAL_EFFECTS_STORAGE_KEY);
    } else {
      window.localStorage.setItem(SEASONAL_EFFECTS_STORAGE_KEY, 'false');
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function SystemConfigProvider({ children }) {
  const { user, isGuest, hasPermission } = useAuth();
  const initialAppearance = useMemo(() => getCachedAppearance(), []);
  const [modules, setModules] = useState({});
  const [moduleGroups, setModuleGroups] = useState([]);
  const [primaryColor, setPrimaryColor] = useState(initialAppearance.primaryColor);
  const [backgroundColor, setBackgroundColor] = useState(initialAppearance.backgroundColor);
  const [seasonTheme, setSeasonTheme] = useState(initialAppearance.seasonTheme);
  const [autoSeasonEnabled, setAutoSeasonEnabled] = useState(initialAppearance.autoSeasonEnabled);
  const [seasonalEffectsEnabled, setSeasonalEffectsEnabled] = useState(
    initialAppearance.seasonalEffectsEnabled
  );
  const [effectiveSeason, setEffectiveSeason] = useState(() =>
    resolveEffectiveSeason(initialAppearance.seasonTheme, initialAppearance.autoSeasonEnabled)
  );
  const [googleClientId, setGoogleClientId] = useState(
    () => import.meta.env.VITE_GOOGLE_CLIENT_ID || ''
  );
  const [configLoaded, setConfigLoaded] = useState(false);

  const appearanceRef = useRef({
    primaryColor: initialAppearance.primaryColor,
    backgroundColor: initialAppearance.backgroundColor,
    seasonTheme: initialAppearance.seasonTheme,
    autoSeasonEnabled: initialAppearance.autoSeasonEnabled,
    seasonalEffectsEnabled: initialAppearance.seasonalEffectsEnabled,
  });

  const subjectRole = !isGuest && user ? user.role_slug || 'learner' : 'guest';
  const isAdminRole = Boolean(
    !isGuest && user && (user.role_slug === 'admin' || user.is_superuser)
  );
  const canBypassMaintenance = Boolean(
    isAdminRole || (!isGuest && user && hasPermission('modules.toggle'))
  );

  const applyAppearance = useCallback((nextAppearance) => {
    if (!nextAppearance || typeof nextAppearance !== 'object') return;
    const prev = appearanceRef.current;

    const rawPrimary = nextAppearance.primary_color ?? nextAppearance.primaryColor;
    const rawBg = nextAppearance.background_color ?? nextAppearance.backgroundColor;
    const rawSeason = nextAppearance.season_theme ?? nextAppearance.seasonTheme;
    const rawAuto = nextAppearance.auto_season_enabled ?? nextAppearance.autoSeasonEnabled;
    const rawEffects =
      nextAppearance.seasonal_effects_enabled ?? nextAppearance.seasonalEffectsEnabled;
    const rawEffective = nextAppearance.effective_season ?? nextAppearance.effectiveSeason;

    const nextPrimary = rawPrimary !== undefined
      ? normalizeHexColor(rawPrimary) || DEFAULT_PRIMARY_COLOR
      : prev.primaryColor;
    const nextBg = rawBg !== undefined
      ? normalizeHexColor(rawBg) || DEFAULT_BACKGROUND_COLOR
      : prev.backgroundColor;
    const nextSeason = rawSeason !== undefined
      ? SEASON_THEME_IDS.includes(rawSeason) ? rawSeason : 'default'
      : prev.seasonTheme;
    const nextAuto = rawAuto !== undefined ? Boolean(rawAuto) : prev.autoSeasonEnabled;
    const nextEffects = rawEffects !== undefined ? Boolean(rawEffects) : prev.seasonalEffectsEnabled;

    const nextEffective =
      SEASON_THEME_IDS.includes(rawEffective) && rawEffective !== 'default'
        ? rawEffective
        : resolveEffectiveSeason(nextSeason, nextAuto);

    const seasonalPalette =
      nextSeason !== 'default' || nextAuto ? SEASONAL_THEMES[nextEffective] : null;

    const applied = applyAppTheme({
      primaryColor: nextPrimary,
      backgroundColor: nextBg,
      heroCream: seasonalPalette?.heroCream,
      cheerBg: seasonalPalette?.cheerBg,
    });

    writeAppearanceMetaCache(nextSeason, nextAuto, nextEffects);

    appearanceRef.current = {
      primaryColor: applied.primaryColor,
      backgroundColor: applied.backgroundColor,
      seasonTheme: nextSeason,
      autoSeasonEnabled: nextAuto,
      seasonalEffectsEnabled: nextEffects,
    };

    setPrimaryColor(applied.primaryColor);
    setBackgroundColor(applied.backgroundColor);
    setSeasonTheme(nextSeason);
    setAutoSeasonEnabled(nextAuto);
    setSeasonalEffectsEnabled(nextEffects);
    setEffectiveSeason(nextEffective);
  }, []);

  const applyPublicConfigPayload = useCallback(
    (data) => {
      if (data?.modules && typeof data.modules === 'object') {
        setModules(data.modules);
      }
      if (Array.isArray(data?.module_groups)) {
        setModuleGroups(data.module_groups);
      }
      if (data?.appearance && typeof data.appearance === 'object') {
        applyAppearance(data.appearance);
      }
      if (data?.google_client_id) {
        setGoogleClientId(data.google_client_id);
      }
    },
    [applyAppearance]
  );

  const refreshSystemConfig = useCallback(async () => {
    try {
      const data = await fetchPublicSystemConfig();
      applyPublicConfigPayload(data);
    } catch {
      // Keep default enabled behavior if server is temporarily unreachable
    } finally {
      setConfigLoaded(true);
    }
  }, [applyPublicConfigPayload]);

  useEffect(() => {
    let ignore = false;
    fetchPublicSystemConfig()
      .then((data) => {
        if (ignore) return;
        applyPublicConfigPayload(data);
      })
      .catch(() => {})
      .finally(() => {
        if (!ignore) setConfigLoaded(true);
      });
    return () => {
      ignore = true;
    };
  }, [applyPublicConfigPayload]);

  const updateModulesSnapshot = useCallback((nextModulesMap) => {
    if (nextModulesMap && typeof nextModulesMap === 'object') {
      setModules(nextModulesMap);
    }
  }, []);

  const updateAppearanceSnapshot = useCallback(
    (nextAppearance) => {
      applyAppearance(nextAppearance);
    },
    [applyAppearance]
  );

  const updatePrimaryColorSnapshot = useCallback(
    (nextColor) => {
      updateAppearanceSnapshot({ primary_color: nextColor });
    },
    [updateAppearanceSnapshot]
  );

  const getModuleBlockReason = useCallback(
    (key) => {
      const entry = modules?.[key];
      if (!entry || isAdminRole) return null;
      if (
        entry.role_scoped &&
        Array.isArray(entry.allowed_roles) &&
        !entry.allowed_roles.includes(subjectRole)
      ) {
        return 'role_restricted';
      }
      if (!canBypassMaintenance && !entry.is_enabled) {
        return 'disabled';
      }
      return null;
    },
    [modules, isAdminRole, subjectRole, canBypassMaintenance]
  );

  const isModuleEnabled = useCallback(
    (key) => getModuleBlockReason(key) === null,
    [getModuleBlockReason]
  );

  const getModuleInfo = useCallback(
    (key) => modules?.[key] || null,
    [modules]
  );

  const value = useMemo(
    () => ({
      modules,
      moduleGroups,
      primaryColor,
      backgroundColor,
      seasonTheme,
      effectiveSeason,
      autoSeasonEnabled,
      seasonalEffectsEnabled,
      googleClientId,
      configLoaded,
      isModuleEnabled,
      getModuleBlockReason,
      getModuleInfo,
      refreshSystemConfig,
      updateModulesSnapshot,
      updateAppearanceSnapshot,
      updatePrimaryColorSnapshot,
    }),
    [
      modules,
      moduleGroups,
      primaryColor,
      backgroundColor,
      seasonTheme,
      effectiveSeason,
      autoSeasonEnabled,
      seasonalEffectsEnabled,
      googleClientId,
      configLoaded,
      isModuleEnabled,
      getModuleBlockReason,
      getModuleInfo,
      refreshSystemConfig,
      updateModulesSnapshot,
      updateAppearanceSnapshot,
      updatePrimaryColorSnapshot,
    ]
  );

  return (
    <SystemConfigContext.Provider value={value}>
      {children}
    </SystemConfigContext.Provider>
  );
}
