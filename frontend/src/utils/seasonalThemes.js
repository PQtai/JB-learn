export const SEASON_THEME_IDS = ['default', 'spring', 'summer', 'autumn', 'winter'];

export function getSeasonFromDate(date = new Date()) {
  const month = date.getMonth() + 1;
  if (month >= 3 && month <= 5) return 'spring';
  if (month >= 6 && month <= 8) return 'summer';
  if (month >= 9 && month <= 11) return 'autumn';
  return 'winter';
}

export function resolveEffectiveSeason(
  seasonTheme,
  autoSeasonEnabled,
  date = new Date()
) {
  if (autoSeasonEnabled) {
    return getSeasonFromDate(date);
  }
  if (SEASON_THEME_IDS.includes(seasonTheme) && seasonTheme !== 'default') {
    return seasonTheme;
  }
  return 'spring';
}

export const SEASONAL_THEMES = {
  default: {
    id: 'default',
    primaryColor: '#0369A1',
    backgroundColor: '#F8FAFC',
    heroCream: '#FCF0E0',
    cheerBg: '#EEF4FC',
    greetingKey: 'study:courses.roadmap.heroGreetingJp',
    effectType: 'none',
  },
  spring: {
    id: 'spring',
    primaryColor: '#0369A1',
    backgroundColor: '#FCF7F6',
    heroCream: '#FCF0E0',
    cheerBg: '#FBF1F3',
    greetingKey: 'study:courses.roadmap.seasonGreetings.spring',
    effectType: 'sakura',
  },
  summer: {
    id: 'summer',
    primaryColor: '#0369A1',
    backgroundColor: '#F2F8FB',
    heroCream: '#EEF5F9',
    cheerBg: '#EBF5FB',
    greetingKey: 'study:courses.roadmap.seasonGreetings.summer',
    effectType: 'breeze',
  },
  autumn: {
    id: 'autumn',
    primaryColor: '#B45309',
    backgroundColor: '#FAF6F0',
    heroCream: '#FCF2E5',
    cheerBg: '#FAF2E8',
    greetingKey: 'study:courses.roadmap.seasonGreetings.autumn',
    effectType: 'momiji',
  },
  winter: {
    id: 'winter',
    primaryColor: '#1E40AF',
    backgroundColor: '#F3F6FA',
    heroCream: '#F1F5F8',
    cheerBg: '#EDF3FA',
    greetingKey: 'study:courses.roadmap.seasonGreetings.winter',
    effectType: 'snow',
  },
};

const loadDefaultHeroImage = () => import('../assets/courses/hero-fuji-sakura.jpg');

const SEASONAL_HERO_LOADERS = {
  default: loadDefaultHeroImage,
  spring: loadDefaultHeroImage,
  summer: () => import('../assets/courses/hero-summer.jpg'),
  autumn: () => import('../assets/courses/hero-autumn.jpg'),
  winter: () => import('../assets/courses/hero-winter.jpg'),
};

export async function loadSeasonalHeroImage(seasonId) {
  const loader = SEASONAL_HERO_LOADERS[seasonId] || loadDefaultHeroImage;
  const mod = await loader();
  return mod?.default || mod;
}
