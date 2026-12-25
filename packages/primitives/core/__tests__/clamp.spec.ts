import { describe, expect, it } from 'vitest';
import { clamp, roundToStepPrecision, snapValueToStep } from '../src/clamp';

describe('clamp', () => {
    it('returns the value when it is within range', () => {
        expect(clamp(5, 0, 10)).toBe(5);
        expect(clamp(0, 0, 10)).toBe(0);
        expect(clamp(10, 0, 10)).toBe(10);
    });

    it('clamps to the boundaries when out of range', () => {
        expect(clamp(-1, 0, 10)).toBe(0);
        expect(clamp(15, 0, 10)).toBe(10);
    });

    it('defaults to an unbounded range', () => {
        expect(clamp(5)).toBe(5);
        expect(clamp(-1e9)).toBe(-1e9);
        // only a lower bound
        expect(clamp(-5, 0)).toBe(0);
        expect(clamp(5, 0)).toBe(5);
        // only an upper bound (min defaults to -Infinity)
        expect(clamp(5, undefined, 3)).toBe(3);
    });

    it('lets max win when min > max', () => {
        expect(clamp(5, 10, 0)).toBe(0);
    });
});

describe('roundToStepPrecision', () => {
    it('leaves the value unchanged for an integer step', () => {
        expect(roundToStepPrecision(5, 1)).toBe(5);
        expect(roundToStepPrecision(123.456, 5)).toBe(123.456);
    });

    it('rounds to the precision implied by a decimal step', () => {
        expect(roundToStepPrecision(1.23456, 0.1)).toBe(1.23);
        expect(roundToStepPrecision(2.345, 0.01)).toBe(2.345);
    });

    it('handles steps that print in exponential notation', () => {
        expect(roundToStepPrecision(0.0000013, 1e-7)).toBe(0.0000013);
        expect(roundToStepPrecision(0.1 + 0.2, 1e-7)).toBe(0.3);
    });

    it('rounds subnormal values without overflowing the scale', () => {
        expect(roundToStepPrecision(2e-308, 1e-308)).toBe(2e-308);
        expect(roundToStepPrecision(1.24e-308, 1e-308)).toBe(1.2e-308);
    });

    it('corrects floating point drift', () => {
        expect(roundToStepPrecision(0.1 + 0.2, 0.1)).toBe(0.3);
    });
});

describe('snapValueToStep', () => {
    it('snaps to the nearest multiple of the step', () => {
        expect(snapValueToStep(3, 0, 100, 5)).toBe(5);
        expect(snapValueToStep(2, 0, 100, 5)).toBe(0);
        expect(snapValueToStep(7, 0, 100, 5)).toBe(5);
    });

    it('rounds halves up away from zero', () => {
        expect(snapValueToStep(2.5, 0, 10, 1)).toBe(3);
    });

    it('snaps relative to an offset min, with no bounds', () => {
        expect(snapValueToStep(-3, undefined, undefined, 5)).toBe(-5);
    });

    it('keeps the decimals of an offset min', () => {
        expect(snapValueToStep(0.6, 0.125, 10, 0.5)).toBe(0.625);
        expect(snapValueToStep(1.1, 0.125, 10, 0.5)).toBe(1.125);
        expect(snapValueToStep(10, 0.125, 10, 0.5)).toBe(9.625);
    });

    it('snaps to a step that prints in exponential notation', () => {
        expect(snapValueToStep(0.00000126, 0, 1, 1e-7)).toBe(0.0000013);
    });

    it('snaps with a subnormal step', () => {
        expect(snapValueToStep(2.4e-308, 0, 1, 1e-308)).toBe(2e-308);
    });

    it('clamps the snapped value to min', () => {
        expect(snapValueToStep(-10, 0, 100, 5)).toBe(0);
    });

    it('clamps to the largest in-range multiple when above max', () => {
        expect(snapValueToStep(1000, 0, 10, 3)).toBe(9);
        // same behavior when only a max is provided
        expect(snapValueToStep(1000, undefined, 10, 3)).toBe(9);
    });

    it('stays on the step grid when max is just below a grid point', () => {
        expect(snapValueToStep(1e-6, 0, 2.999999999e-7, 1e-7)).toBe(2e-7);
        expect(snapValueToStep(1, 0.125, 0.624, 0.5)).toBe(0.125);
    });

    it('keeps max when it is on the decimal step grid', () => {
        expect(snapValueToStep(1, 0.1, 0.3, 0.1)).toBe(0.3);
    });
});
