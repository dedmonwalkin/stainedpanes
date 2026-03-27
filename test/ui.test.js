import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { renderLanding, renderView, renderError } from '../src/services/stainedPanesUiService.js';

describe('UI rendering', () => {
  test('renderLanding produces valid HTML', () => {
    const html = renderLanding();
    assert.ok(html.includes('<!DOCTYPE html>'));
    assert.ok(html.includes('StainedPanes'));
    assert.ok(html.includes('Use My Location'));
    assert.ok(html.includes('name="q"'));
  });

  test('renderLanding includes family mode checkbox', () => {
    const html = renderLanding();
    assert.ok(html.includes('familyMode'));
    assert.ok(html.includes('Family-friendly'));
  });

  test('renderView renders panels for location', () => {
    const loc = { city: 'Dallas', state: 'TX', display: 'Dallas, TX' };
    const html = renderView(loc);
    assert.ok(html.includes('Dallas'));
    assert.ok(html.includes('stained-grid'));
    assert.ok(html.includes('iframe'));
    assert.ok(html.includes('Weather'));
    assert.ok(html.includes('Local News'));
  });

  test('renderView escapes XSS in city name', () => {
    const loc = { city: '<script>alert(1)</script>', state: 'XX', display: 'bad' };
    const html = renderView(loc);
    assert.ok(!html.includes('<script>alert(1)</script>'));
    assert.ok(html.includes('&lt;script&gt;'));
  });

  test('renderView includes hero image section', () => {
    const loc = { city: 'Chicago', state: 'IL', display: 'Chicago, IL' };
    const html = renderView(loc);
    assert.ok(html.includes('hero'));
    assert.ok(html.includes('Chicago'));
  });

  test('renderView includes change location link', () => {
    const loc = { city: 'Austin', state: 'TX', display: 'Austin, TX' };
    const html = renderView(loc);
    assert.ok(html.includes('Change Location'));
  });

  test('renderError shows status and message', () => {
    const html = renderError(404, 'Not found');
    assert.ok(html.includes('Error 404'));
    assert.ok(html.includes('Not found'));
    assert.ok(html.includes('Back to home'));
  });

  test('renderError escapes message', () => {
    const html = renderError(400, '<img src=x>');
    assert.ok(!html.includes('<img src=x>'));
    assert.ok(html.includes('&lt;img'));
  });
});
