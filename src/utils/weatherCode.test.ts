import { describe, expect, it } from 'vitest';
import { describeWmoCode } from './weatherCode';

describe('describeWmoCode', () => {
  it('returns readable description for all WMO weather groups', () => {
    expect(describeWmoCode(0)).toBe('Clear');
    expect(describeWmoCode(2)).toBe('Cloudy');
    expect(describeWmoCode(45)).toBe('Fog');
    expect(describeWmoCode(61)).toBe('Rain');
    expect(describeWmoCode(73)).toBe('Snow');
    expect(describeWmoCode(80)).toBe('Showers');
    expect(describeWmoCode(85)).toBe('Snow showers');
    expect(describeWmoCode(95)).toBe('Storm');
    expect(describeWmoCode(50)).toBe('Code 50');
  });
});
