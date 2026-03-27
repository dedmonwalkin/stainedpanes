const PANEL_TYPES = [
  { id: 'weather',      label: 'Weather',              icon: '🌤',  family: true,  gridArea: 'weather' },
  { id: 'news',         label: 'Local News',           icon: '📰',  family: true,  gridArea: 'news' },
  { id: 'sports',       label: 'Sports',               icon: '🏟',  family: true,  gridArea: 'sports' },
  { id: 'events',       label: 'Events',               icon: '🎪',  family: true,  gridArea: 'events' },
  { id: 'family',       label: 'Family Events',        icon: '👨‍👩‍👧‍👦', family: true,  gridArea: 'family' },
  { id: 'marketplace',  label: 'Marketplace',          icon: '🛒',  family: true,  gridArea: 'marketplace' },
  { id: 'restaurants',  label: 'Restaurant Deals',     icon: '🍽',  family: true,  gridArea: 'restaurants' },
  { id: 'social',       label: 'Local Social',         icon: '💬',  family: true,  gridArea: 'social' },
  { id: 'newsletters',  label: 'Newsletters',          icon: '📬',  family: true,  gridArea: 'newsletters' },
  { id: 'sponsored',    label: 'Sponsored',            icon: '⭐',  family: true,  gridArea: 'sponsored' }
];

// Default/fallback URLs by panel type — used when no city-specific mapping exists
const DEFAULT_URLS = {
  weather:     (city, state) => `https://wttr.in/${encodeURIComponent(city)}?format=4`,
  news:        (city, state) => `https://news.google.com/search?q=${encodeURIComponent(city + ' ' + (state || ''))}`,
  sports:      (city, state) => `https://www.google.com/search?q=${encodeURIComponent(city + ' sports')}&igu=1`,
  events:      (city, state) => `https://www.google.com/search?q=${encodeURIComponent(city + ' events this week')}&igu=1`,
  family:      (city, state) => `https://www.google.com/search?q=${encodeURIComponent(city + ' family events kids')}&igu=1`,
  marketplace: (city, state) => `https://www.google.com/search?q=${encodeURIComponent(city + ' marketplace')}&igu=1`,
  restaurants: (city, state) => `https://www.google.com/search?q=${encodeURIComponent(city + ' restaurant deals')}&igu=1`,
  social:      (city, state) => `https://x.com/search?q=${encodeURIComponent(city)}&f=live`,
  newsletters: (city, state) => `https://www.google.com/search?q=${encodeURIComponent(city + ' local newsletter')}&igu=1`,
  sponsored:   () => null // filled by ad slot
};

// City-specific overrides — add entries here as local markets are tested
const CITY_OVERRIDES = {
  'arlington_tx': {
    news:        'https://www.star-telegram.com/?outputType=amp',
    sports:      'https://www.mlb.com/rangers',
    events:      'https://www.arlingtontx.gov/things_to_do/events',
    restaurants: 'https://www.google.com/maps/search/restaurants+arlington+tx+deals'
  },
  'dallas_tx': {
    news:        'https://www.dallasnews.com/?outputType=amp',
    sports:      'https://www.nba.com/mavericks',
    events:      'https://www.visitdallas.com/events/',
    restaurants: 'https://www.google.com/maps/search/restaurants+dallas+tx+deals'
  },
  'chicago_il': {
    news:        'https://www.chicagotribune.com/?outputType=amp',
    sports:      'https://www.mlb.com/cubs',
    events:      'https://www.choosechicago.com/events/',
    restaurants: 'https://www.google.com/maps/search/restaurants+chicago+il+deals'
  }
};

function cityKey(city, state) {
  const c = (city || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const s = (state || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 2);
  return `${c}_${s}`;
}

export function getPanels(city, state, options = {}) {
  const { familyMode = true } = options;
  const key = cityKey(city, state);
  const overrides = CITY_OVERRIDES[key] || {};

  return PANEL_TYPES
    .filter((p) => familyMode ? p.family : true)
    .map((panel) => {
      let url = overrides[panel.id] || null;
      if (!url) {
        const builder = DEFAULT_URLS[panel.id];
        url = builder ? builder(city, state) : null;
      }
      return { ...panel, url };
    });
}

export function getWeatherEmbedUrl(city) {
  return `https://wttr.in/${encodeURIComponent(city)}?format=4`;
}

export function getLocationImageUrl(city, state) {
  const query = `${city} ${state || ''} skyline`.trim();
  return `https://source.unsplash.com/1200x400/?${encodeURIComponent(query)}`;
}

export { PANEL_TYPES, CITY_OVERRIDES, cityKey };
