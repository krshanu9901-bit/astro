import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateVedicChart, localBirthTimeToUtc } from './astrology.js';

const jaipurBirth = {
  birthDate: '1990-01-01',
  birthTime: '12:00',
  timeZone: 'Asia/Kolkata',
  latitude: 26.9124,
  longitude: 75.7873,
};

test('converts an Indian local birth time to its correct UTC instant', () => {
  assert.equal(localBirthTimeToUtc(jaipurBirth.birthDate, jaipurBirth.birthTime, jaipurBirth.timeZone).toISOString(),
    '1990-01-01T06:30:00.000Z');
});

test('calculates real sidereal planetary, lunar-mansion and whole-sign placements', () => {
  const chart = calculateVedicChart(jaipurBirth);
  assert.equal(chart.sun.sign.name, 'Sagittarius');
  assert.equal(chart.sun.sign.sanskrit, 'Dhanu');
  assert.ok(chart.moon.longitude >= 0 && chart.moon.longitude < 360);
  assert.ok(chart.ascendant.longitude >= 0 && chart.ascendant.longitude < 360);
  assert.equal(chart.nakshatra.name, chart.moon.nakshatra.name);
  assert.ok(chart.nakshatra.pada >= 1 && chart.nakshatra.pada <= 4);
  assert.equal(chart.houses.length, 12);
  assert.deepEqual(chart.houses.map((house) => house.sign.index),
    Array.from({ length: 12 }, (_, index) => (chart.ascendant.sign.index + index) % 12));
  assert.equal(chart.houses.reduce((count, house) => count + house.planets.length, 0), chart.planets.length);
});

test('rejects invalid dates, future birth dates, and unsupported timezones', () => {
  assert.throws(() => localBirthTimeToUtc('1990-02-29', '12:00', 'Asia/Kolkata'), /valid birth date and time/i);
  assert.throws(() => localBirthTimeToUtc('2990-01-01', '12:00', 'Asia/Kolkata'), /future/i);
  assert.throws(() => calculateVedicChart({ ...jaipurBirth, timeZone: 'not/a-real-place' }), /timezone could not be determined/i);
});

test('rejects a local time skipped by the daylight-saving transition', () => {
  assert.throws(() => localBirthTimeToUtc('2024-03-10', '02:30', 'America/New_York'), /daylight-saving/i);
});
