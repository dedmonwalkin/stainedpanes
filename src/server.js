import http from 'node:http';
import { URL } from 'node:url';
import { renderLanding, renderView, renderError } from './services/stainedPanesUiService.js';
import { reverseGeocode, forwardGeocode, parseLatLon } from './services/locationService.js';

const PORT = process.env.PORT || 3000;

function sendHtml(res, statusCode, html) {
  const body = Buffer.from(html, 'utf8');
  res.writeHead(statusCode, { 'Content-Type': 'text/html; charset=utf-8', 'Content-Length': body.length });
  res.end(body);
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) });
  res.end(body);
}

async function route(req, res) {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const { pathname } = url;
  const method = req.method.toUpperCase();

  try {
    if (method === 'GET' && pathname === '/') {
      return sendHtml(res, 200, renderLanding());
    }

    if (method === 'GET' && pathname === '/health') {
      return sendJson(res, 200, { ok: true, service: 'stainedpanes' });
    }

    if (method === 'GET' && pathname === '/view') {
      const lat = url.searchParams.get('lat');
      const lon = url.searchParams.get('lon');
      const q = url.searchParams.get('q');
      const familyMode = url.searchParams.get('family') !== '0';

      let location;

      if (lat && lon) {
        const coords = parseLatLon(lat, lon);
        if (!coords) {
          return sendHtml(res, 400, renderError(400, 'Invalid coordinates.'));
        }
        try {
          location = await reverseGeocode(coords.lat, coords.lon);
        } catch {
          location = { city: 'Your Area', state: null, country: null, display: `${coords.lat}, ${coords.lon}` };
        }
        location.lat = coords.lat;
        location.lon = coords.lon;
      } else if (q) {
        try {
          location = await forwardGeocode(q);
        } catch {
          location = null;
        }
        if (!location) {
          return sendHtml(res, 404, renderError(404, `Could not find location: "${q}". Try a different search.`));
        }
      } else {
        return sendHtml(res, 400, renderError(400, 'Please provide a location (coordinates or search query).'));
      }

      return sendHtml(res, 200, renderView(location, { familyMode }));
    }

    // API endpoint for panels (for future AJAX use)
    if (method === 'GET' && pathname === '/api/v1/panels') {
      const { getPanels } = await import('./services/panelService.js');
      const city = url.searchParams.get('city') || 'Unknown';
      const state = url.searchParams.get('state') || '';
      const familyMode = url.searchParams.get('family') !== '0';
      return sendJson(res, 200, getPanels(city, state, { familyMode }));
    }

    sendHtml(res, 404, renderError(404, 'Page not found.'));
  } catch (error) {
    sendHtml(res, 500, renderError(500, 'Something went wrong. Please try again.'));
  }
}

const server = http.createServer(route);

server.listen(PORT, () => {
  console.log(`StainedPanes listening on http://localhost:${PORT}`);
});
