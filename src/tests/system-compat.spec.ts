import { describe, it, beforeEach, expect } from 'bun:test';

import { newDb } from '../db';
import { IMemoryDb } from '../interfaces';

describe('System functions', () => {
    let db: IMemoryDb;
    let one: (str: string) => any;
    let many: (str: string) => any[];
    beforeEach(() => {
        db = newDb();
        one = db.public.one.bind(db.public);
        many = db.public.many.bind(db.public);
    });

    it('obj_description returns null (but text type, not null type)', () => {
        // This is important for TypeORM 0.3.20+ compatibility
        const result = one(`SELECT obj_description(0, 'pg_class')`);
        expect(result.obj_description).toBeNull();
    });

    it('current_database', () => {
        expect(one(`SELECT current_database()`)).toEqual({ current_database: 'pg_mem' });
    });

    it('version', () => {
        const result = one(`SELECT version()`);
        expect(result.version).toContain('PostgreSQL');
    });

    it('pg_type has rows', () => {
        const result = many(`SELECT typname FROM pg_catalog.pg_type WHERE typname = 'bool'`);
        expect(result.length).toBe(1);
        expect(result[0].typname).toBe('bool');
    });

    it('pg_type has common types', () => {
        const result = many(`SELECT typname FROM pg_catalog.pg_type WHERE typname IN ('int4', 'text', 'bool', 'jsonb')`);
        expect(result.length).toBe(4);
    });

    it('pg_views is empty when no views exist', () => {
        const result = many(`SELECT * FROM pg_catalog.pg_views`);
        expect(result).toEqual([]);
    });

    it('pg_views lists created views', () => {
        many(`CREATE TABLE people (name text, age int);
              CREATE VIEW minors AS SELECT name FROM people WHERE age < 18`);
        const result = many(`SELECT schemaname, viewname FROM pg_catalog.pg_views WHERE schemaname = 'public'`);
        expect(result).toEqual([{ schemaname: 'public', viewname: 'minors' }]);
    });

    it('current_setting', () => {
        expect(one(`SELECT current_setting('server_version')`)).toEqual({ current_setting: '14.0' });
    });

    it('current_setting with missing_ok', () => {
        expect(one(`SELECT current_setting('nonexistent', true)`)).toEqual({ current_setting: null });
    });
});
