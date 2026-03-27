import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { getPanels, getLocationImageUrl, cityKey, PANEL_TYPES } from '../src/services/panelService.js';

describe('panelService', () => {
  test('getPanels returns all panel types for unknown city', () => {
    const panels = getPanels('Nowhere', 'XX');
    assert.ok(panels.length >= 8);
    assert.ok(panels.every((p) => p.id && p.label && p.gridArea));
  });

  test('getPanels generates URLs for all non-sponsored panels', () => {
    const panels = getPanels('Dallas', 'TX');
    const withUrls = panels.filter((p) => p.id !== 'sponsored' && p.url);
    assert.ok(withUrls.length >= 8);
  });

  test('getPanels uses city overrides when available', () => {
    const panels = getPanels('Dallas', 'TX');
    const news = panels.find((p) => p.id === 'news');
    assert.ok(news.url.includes('dallasnews'));
  });

  test('getPanels falls back to generic URLs for unknown city', () => {
    const panels = getPanels('Smalltown', 'KS');
    const news = panels.find((p) => p.id === 'news');
    assert.ok(news.url.includes('news.google.com'));
  });

  test('cityKey normalizes city and state', () => {
    assert.equal(cityKey('Dallas', 'TX'), 'dallas_tx');
    assert.equal(cityKey('New York', 'New York'), 'newyork_ne');
    assert.equal(cityKey('', ''), '_');
  });

  test('getLocationImageUrl includes city name', () => {
    const url = getLocationImageUrl('Chicago', 'IL');
    assert.ok(url.includes('Chicago'));
    assert.ok(url.includes('skyline'));
  });

  test('sponsored panel has no URL', () => {
    const panels = getPanels('Dallas', 'TX');
    const sponsored = panels.find((p) => p.id === 'sponsored');
    assert.equal(sponsored.url, null);
  });

  test('PANEL_TYPES all have unique ids', () => {
    const ids = PANEL_TYPES.map((p) => p.id);
    assert.equal(new Set(ids).size, ids.length);
  });
});
