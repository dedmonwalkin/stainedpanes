import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { parseLatLon } from '../src/services/locationService.js';

describe('locationService', () => {
  test('parseLatLon accepts valid coords', () => {
    const result = parseLatLon('32.747', '-97.094');
    assert.deepEqual(result, { lat: 32.747, lon: -97.094 });
  });

  test('parseLatLon rejects non-numeric', () => {
    assert.equal(parseLatLon('abc', 'def'), null);
  });

  test('parseLatLon rejects out-of-range lat', () => {
    assert.equal(parseLatLon('91', '0'), null);
    assert.equal(parseLatLon('-91', '0'), null);
  });

  test('parseLatLon rejects out-of-range lon', () => {
    assert.equal(parseLatLon('0', '181'), null);
    assert.equal(parseLatLon('0', '-181'), null);
  });

  test('parseLatLon handles edge values', () => {
    assert.deepEqual(parseLatLon('90', '180'), { lat: 90, lon: 180 });
    assert.deepEqual(parseLatLon('-90', '-180'), { lat: -90, lon: -180 });
  });

  test('parseLatLon rejects empty strings', () => {
    assert.equal(parseLatLon('', ''), null);
  });
});
