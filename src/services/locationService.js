import https from 'node:https';

const GEOCODE_TIMEOUT_MS = 5000;

export function httpGet(url, timeoutMs = GEOCODE_TIMEOUT_MS) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, { headers: { 'User-Agent': 'StainedPanes/0.1' } }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        const raw = Buffer.concat(chunks).toString('utf8');
        try { resolve({ status: res.statusCode, body: JSON.parse(raw) }); }
        catch { reject(new Error(`Bad JSON from geocode API`)); }
      });
    });
    req.setTimeout(timeoutMs, () => req.destroy(new Error('Geocode request timed out')));
    req.on('error', reject);
  });
}

export async function reverseGeocode(lat, lon) {
  const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&zoom=10`;
  const res = await httpGet(url);
  if (res.status !== 200 || !res.body?.address) {
    return { city: 'Unknown', state: null, country: null, display: `${lat}, ${lon}` };
  }
  const a = res.body.address;
  const city = a.city || a.town || a.village || a.county || 'Unknown';
  const state = a.state || null;
  const country = a.country_code?.toUpperCase() || null;
  return {
    city,
    state,
    country,
    display: res.body.display_name || `${city}, ${state || country || ''}`
  };
}

export async function forwardGeocode(query) {
  const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=1`;
  const res = await httpGet(url);
  if (res.status !== 200 || !res.body?.length) {
    return null;
  }
  const r = res.body[0];
  const lat = parseFloat(r.lat);
  const lon = parseFloat(r.lon);
  const parts = (r.display_name || query).split(',').map(s => s.trim());
  return {
    lat, lon,
    city: parts[0] || query,
    state: parts[1] || null,
    country: parts[parts.length - 1] || null,
    display: r.display_name || query
  };
}

export function parseLatLon(latStr, lonStr) {
  const lat = parseFloat(latStr);
  const lon = parseFloat(lonStr);
  if (Number.isNaN(lat) || Number.isNaN(lon)) return null;
  if (lat < -90 || lat > 90 || lon < -180 || lon > 180) return null;
  return { lat, lon };
}
