import { describe, it, beforeEach, expect } from 'bun:test';

import { newDb } from '../db';
import { IMemoryDb } from '../interfaces';

describe('Date functions', () => {
    let db: IMemoryDb;
    let one: (str: string) => any;
    let none: (str: string) => void;
    beforeEach(() => {
        db = newDb();
        one = db.public.one.bind(db.public);
        none = db.public.none.bind(db.public);
    });

    it('date_trunc hour', () => {
        const result = one(`SELECT date_trunc('hour', timestamp '2001-02-16 20:38:40')`);
        expect(result.date_trunc).toEqual(new Date('2001-02-16T20:00:00.000Z'));
    });

    it('date_trunc day', () => {
        const result = one(`SELECT date_trunc('day', timestamp '2001-02-16 20:38:40')`);
        expect(result.date_trunc).toEqual(new Date('2001-02-16T00:00:00.000Z'));
    });

    it('date_trunc month', () => {
        const result = one(`SELECT date_trunc('month', timestamp '2001-02-16 20:38:40')`);
        expect(result.date_trunc).toEqual(new Date('2001-02-01T00:00:00.000Z'));
    });

    it('date_trunc year', () => {
        const result = one(`SELECT date_trunc('year', timestamp '2001-02-16 20:38:40')`);
        expect(result.date_trunc).toEqual(new Date('2001-01-01T00:00:00.000Z'));
    });

    it('date_part year', () => {
        const result = one(`SELECT date_part('year', timestamp '2001-02-16 20:38:40')`);
        expect(result.date_part).toEqual(2001);
    });

    it('date_part month', () => {
        const result = one(`SELECT date_part('month', timestamp '2001-02-16 20:38:40')`);
        expect(result.date_part).toEqual(2);
    });

    it('date_part day', () => {
        const result = one(`SELECT date_part('day', timestamp '2001-02-16 20:38:40')`);
        expect(result.date_part).toEqual(16);
    });

    it('make_date', () => {
        const result = one(`SELECT make_date(2023, 6, 15)`);
        expect(result.make_date).toEqual(new Date('2023-06-15T00:00:00.000Z'));
    });

    it('to_timestamp from epoch', () => {
        const result = one(`SELECT to_timestamp(0)`);
        expect(result.to_timestamp).toEqual(new Date('1970-01-01T00:00:00.000Z'));
    });

    it('clock_timestamp returns a date', () => {
        const result = one(`SELECT clock_timestamp()`);
        expect(result.clock_timestamp).toBeInstanceOf(Date);
    });

    it('isfinite on normal date', () => {
        const result = one(`SELECT isfinite(timestamp '2001-02-16')`);
        expect(result.isfinite).toBe(true);
    });
});
