import { getPanels, getLocationImageUrl } from './panelService.js';

function esc(str) {
  if (str == null) return '';
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#x27;');
}

const ADSENSE_ID = process.env.ADSENSE_ID || '';

function adsenseSnippet() {
  if (!ADSENSE_ID) return '<!-- AdSense: set ADSENSE_ID env var -->';
  return `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${esc(ADSENSE_ID)}" crossorigin="anonymous"></script>`;
}

function adSlotHtml() {
  if (!ADSENSE_ID) return '<div class="pane-placeholder">Sponsored</div>';
  return `<ins class="adsbygoogle" style="display:block" data-ad-client="${esc(ADSENSE_ID)}" data-ad-slot="auto" data-ad-format="auto" data-full-width-responsive="true"></ins><script>(adsbygoogle = window.adsbygoogle || []).push({});</script>`;
}

export function renderLanding() {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>StainedPanes — Your Local View</title>
${adsenseSnippet()}
<style>
${LANDING_STYLES}
</style>
</head>
<body>
<div class="landing">
  <h1>Stained<span class="accent">Panes</span></h1>
  <p class="tagline">Your city. Your view. Everything local in one place.</p>
  <div class="locate-box">
    <button id="geoBtn" class="btn btn-primary" onclick="detectLocation()">Use My Location</button>
    <span class="or">or</span>
    <form action="/view" method="GET" class="search-form">
      <input type="text" name="q" placeholder="Enter city or zip code" required autocomplete="off">
      <button type="submit" class="btn btn-secondary">Go</button>
    </form>
  </div>
  <div id="geoStatus" class="geo-status"></div>
  <div class="settings-toggle">
    <label><input type="checkbox" id="familyMode" checked> Family-friendly mode</label>
  </div>
</div>
<script>
function detectLocation() {
  var status = document.getElementById('geoStatus');
  var fam = document.getElementById('familyMode').checked;
  if (!navigator.geolocation) {
    status.textContent = 'Geolocation not supported by your browser.';
    return;
  }
  status.textContent = 'Detecting location...';
  navigator.geolocation.getCurrentPosition(function(pos) {
    var url = '/view?lat=' + pos.coords.latitude + '&lon=' + pos.coords.longitude;
    if (fam) url += '&family=1';
    window.location.href = url;
  }, function(err) {
    status.textContent = 'Could not detect location. Please enter it manually.';
  }, { timeout: 8000 });
}
</script>
</body>
</html>`;
}

export function renderView(location, options = {}) {
  const { city, state, display } = location;
  const familyMode = options.familyMode !== false;
  const panels = getPanels(city, state, { familyMode });
  const heroUrl = getLocationImageUrl(city, state);

  const paneHtml = panels.map((p) => {
    if (p.id === 'sponsored') {
      return `<div class="pane pane-${esc(p.id)}" style="grid-area:${esc(p.gridArea)}">
        <div class="pane-header"><span class="pane-icon">${p.icon}</span> ${esc(p.label)}</div>
        <div class="pane-body">${adSlotHtml()}</div>
      </div>`;
    }
    if (!p.url) {
      return `<div class="pane pane-${esc(p.id)}" style="grid-area:${esc(p.gridArea)}">
        <div class="pane-header"><span class="pane-icon">${p.icon}</span> ${esc(p.label)}</div>
        <div class="pane-body"><div class="pane-placeholder">Coming soon</div></div>
      </div>`;
    }
    return `<div class="pane pane-${esc(p.id)}" style="grid-area:${esc(p.gridArea)}">
      <div class="pane-header">
        <span class="pane-icon">${p.icon}</span> ${esc(p.label)}
        <a href="${esc(p.url)}" target="_blank" class="pane-expand" title="Open in new tab">&#x2197;</a>
      </div>
      <div class="pane-body">
        <iframe src="${esc(p.url)}" loading="lazy" sandbox="allow-scripts allow-same-origin allow-popups" referrerpolicy="no-referrer" title="${esc(p.label)}"></iframe>
      </div>
    </div>`;
  }).join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(city)} — StainedPanes</title>
${adsenseSnippet()}
<style>
${VIEW_STYLES}
</style>
</head>
<body>
<header class="top-bar">
  <a href="/" class="logo">Stained<span class="accent">Panes</span></a>
  <div class="location-display">${esc(display || city)}</div>
  <a href="/" class="btn-change">Change Location</a>
</header>

<section class="hero" style="background-image:url('${esc(heroUrl)}')">
  <div class="hero-overlay">
    <h1>${esc(city)}</h1>
    <p>${esc(state || '')}</p>
  </div>
</section>

<main class="stained-grid">
${paneHtml}
</main>

<footer class="footer">
  <p>StainedPanes &mdash; Your hyper-local portal</p>
</footer>
</body>
</html>`;
}

export function renderError(statusCode, message) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Error — StainedPanes</title>
<style>${LANDING_STYLES}</style>
</head>
<body>
<div class="landing">
  <h1>Stained<span class="accent">Panes</span></h1>
  <div class="error-box">
    <strong>Error ${esc(String(statusCode))}</strong>
    <p>${esc(message)}</p>
  </div>
  <p><a href="/">Back to home</a></p>
</div>
</body>
</html>`;
}

const LANDING_STYLES = `
* { box-sizing:border-box; margin:0; padding:0; }
body { font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; background:linear-gradient(135deg,#1a1a2e 0%,#16213e 50%,#0f3460 100%); color:#e0e0e0; min-height:100vh; }
.landing { max-width:540px; margin:0 auto; padding:80px 20px; text-align:center; }
h1 { font-size:3rem; font-weight:800; color:#fff; margin-bottom:8px; }
.accent { color:#e94560; }
.tagline { font-size:1.1rem; color:#a0a0b0; margin-bottom:40px; }
.locate-box { display:flex; flex-wrap:wrap; align-items:center; justify-content:center; gap:12px; margin-bottom:16px; }
.or { color:#636e72; font-size:0.85rem; }
.search-form { display:flex; gap:8px; }
.search-form input { padding:10px 14px; border:1px solid #333; border-radius:8px; font-size:1rem; background:#1e1e30; color:#fff; width:220px; }
.btn { padding:10px 22px; border:none; border-radius:8px; font-size:0.95rem; cursor:pointer; font-weight:600; }
.btn-primary { background:#e94560; color:#fff; }
.btn-primary:hover { background:#c73e54; }
.btn-secondary { background:#0f3460; color:#fff; border:1px solid #e94560; }
.btn-secondary:hover { background:#16213e; }
.geo-status { font-size:0.85rem; color:#a0a0b0; min-height:20px; margin-bottom:12px; }
.settings-toggle { font-size:0.85rem; color:#a0a0b0; }
.settings-toggle label { cursor:pointer; }
.error-box { background:rgba(233,69,96,0.15); border:1px solid #e94560; border-radius:8px; padding:16px; margin-bottom:20px; }
`;

const VIEW_STYLES = `
* { box-sizing:border-box; margin:0; padding:0; }
body { font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; background:#0d0d1a; color:#e0e0e0; }
.top-bar { display:flex; align-items:center; justify-content:space-between; padding:12px 20px; background:#1a1a2e; border-bottom:1px solid #2a2a3e; }
.logo { font-size:1.2rem; font-weight:800; color:#fff; text-decoration:none; }
.accent { color:#e94560; }
.location-display { font-size:0.9rem; color:#a0a0b0; }
.btn-change { font-size:0.8rem; color:#e94560; text-decoration:none; padding:6px 14px; border:1px solid #e94560; border-radius:6px; }
.btn-change:hover { background:#e94560; color:#fff; }

.hero { height:280px; background-size:cover; background-position:center; position:relative; }
.hero-overlay { position:absolute; bottom:0; left:0; right:0; padding:30px 24px 20px; background:linear-gradient(transparent,rgba(13,13,26,0.95)); }
.hero-overlay h1 { font-size:2.4rem; font-weight:800; color:#fff; }
.hero-overlay p { font-size:1rem; color:#a0a0b0; }

.stained-grid {
  display:grid;
  grid-template-columns:repeat(4,1fr);
  grid-template-rows:auto;
  grid-template-areas:
    "weather weather news news"
    "sports events events social"
    "family family marketplace marketplace"
    "restaurants newsletters sponsored sponsored";
  gap:3px;
  padding:3px;
  background:#1a1a2e;
}
.pane {
  background:#12121f;
  border:1px solid #2a2a3e;
  border-radius:4px;
  overflow:hidden;
  display:flex;
  flex-direction:column;
  min-height:320px;
}
.pane-header {
  display:flex; align-items:center; gap:6px;
  padding:8px 12px;
  background:#1a1a2e;
  font-size:0.82rem; font-weight:600; color:#c0c0d0;
  border-bottom:2px solid #e94560;
}
.pane-icon { font-size:1rem; }
.pane-expand { margin-left:auto; color:#e94560; text-decoration:none; font-size:0.9rem; }
.pane-body { flex:1; position:relative; }
.pane-body iframe { width:100%; height:100%; border:none; position:absolute; top:0; left:0; background:#1e1e30; }
.pane-placeholder { display:flex; align-items:center; justify-content:center; height:100%; color:#636e72; font-size:0.9rem; }

.footer { text-align:center; padding:24px; font-size:0.8rem; color:#636e72; }

@media (max-width:900px) {
  .stained-grid {
    grid-template-columns:repeat(2,1fr);
    grid-template-areas:
      "weather news"
      "sports events"
      "social family"
      "marketplace restaurants"
      "newsletters sponsored";
  }
}
@media (max-width:500px) {
  .stained-grid {
    grid-template-columns:1fr;
    grid-template-areas:
      "weather" "news" "sports" "events" "social"
      "family" "marketplace" "restaurants" "newsletters" "sponsored";
  }
  .hero { height:180px; }
}
`;
