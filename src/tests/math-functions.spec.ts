import { describe, it, beforeEach, expect } from 'bun:test';

import { newDb } from '../db';
import { IMemoryDb } from '../interfaces';

describe('Math functions', () => {
    let db: IMemoryDb;
    let one: (str: string) => any;
    beforeEach(() => {
        db = newDb();
        one = db.public.one.bind(db.public);
    });

    it('abs positive', () => {
        expect(one(`SELECT abs(-5)`)).toEqual({ abs: 5 });
    });

    it('abs negative', () => {
        expect(one(`SELECT abs(5)`)).toEqual({ abs: 5 });
    });

    it('ceil', () => {
        expect(one(`SELECT ceil(4.2)`)).toEqual({ ceil: 5 });
    });

    it('ceiling alias', () => {
        expect(one(`SELECT ceiling(4.2)`)).toEqual({ ceiling: 5 });
    });

    it('floor', () => {
        expect(one(`SELECT floor(4.8)`)).toEqual({ floor: 4 });
    });

    it('round no precision', () => {
        expect(one(`SELECT round(4.5)`)).toEqual({ round: 5 });
    });

    it('round with precision', () => {
        expect(one(`SELECT round(4.567, 2)`)).toEqual({ round: 4.57 });
    });

    it('trunc', () => {
        expect(one(`SELECT trunc(4.9)`)).toEqual({ trunc: 4 });
    });

    it('trunc with precision', () => {
        expect(one(`SELECT trunc(4.567, 2)`)).toEqual({ trunc: 4.56 });
    });

    it('sqrt', () => {
        expect(one(`SELECT sqrt(16.0)`)).toEqual({ sqrt: 4 });
    });

    it('cbrt', () => {
        expect(one(`SELECT cbrt(27.0)`)).toEqual({ cbrt: 3 });
    });

    it('power', () => {
        expect(one(`SELECT power(2.0, 10.0)`)).toEqual({ power: 1024 });
    });

    it('exp', () => {
        const result = one(`SELECT exp(1.0)`);
        expect(result.exp).toBeCloseTo(Math.E, 10);
    });

    it('ln', () => {
        const result = one(`SELECT ln(2.718281828459045)`);
        expect(result.ln).toBeCloseTo(1, 10);
    });

    it('log (base 10)', () => {
        expect(one(`SELECT log(100.0)`)).toEqual({ log: 2 });
    });

    it('log10', () => {
        expect(one(`SELECT log10(1000.0)`)).toEqual({ log10: 3 });
    });

    it('mod', () => {
        expect(one(`SELECT mod(9, 4)`)).toEqual({ mod: 1 });
    });

    it('sign positive', () => {
        expect(one(`SELECT sign(5.0)`)).toEqual({ sign: 1 });
    });

    it('sign negative', () => {
        expect(one(`SELECT sign(-5.0)`)).toEqual({ sign: -1 });
    });

    it('sign zero', () => {
        expect(one(`SELECT sign(0.0)`)).toEqual({ sign: 0 });
    });

    it('random returns float between 0 and 1', () => {
        const result = one(`SELECT random()`);
        expect(result.random).toBeGreaterThanOrEqual(0);
        expect(result.random).toBeLessThan(1);
    });

    it('pi', () => {
        const result = one(`SELECT pi()`);
        expect(result.pi).toBeCloseTo(Math.PI, 10);
    });

    it('degrees', () => {
        const result = one(`SELECT degrees(${Math.PI})`);
        expect(result.degrees).toBeCloseTo(180, 10);
    });

    it('radians', () => {
        const result = one(`SELECT radians(180.0)`);
        expect(result.radians).toBeCloseTo(Math.PI, 10);
    });

    it('div', () => {
        expect(one(`SELECT div(9, 4)`)).toEqual({ div: 2 });
    });

    it('gcd', () => {
        expect(one(`SELECT gcd(12, 8)`)).toEqual({ gcd: 4 });
    });

    it('lcm', () => {
        expect(one(`SELECT lcm(12, 8)`)).toEqual({ lcm: 24 });
    });

    it('greatest with floats', () => {
        expect(one(`SELECT greatest(1.5, 2.5, 0.5)`)).toEqual({ greatest: 2.5 });
    });

    it('least with floats', () => {
        expect(one(`SELECT least(1.5, 2.5, 0.5)`)).toEqual({ least: 0.5 });
    });
});
