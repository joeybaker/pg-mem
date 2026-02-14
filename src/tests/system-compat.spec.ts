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

    // ========== obj_description ==========

    it('obj_description with two args returns null', () => {
        const result = one(`SELECT obj_description(0, 'pg_class')`);
        expect(result.obj_description).toBeNull();
    });

    it('obj_description with one arg returns null', () => {
        const result = one(`SELECT obj_description(0)`);
        expect(result.obj_description).toBeNull();
    });

    // ========== col_description ==========

    it('col_description returns null', () => {
        const result = one(`SELECT col_description(0, 1)`);
        expect(result.col_description).toBeNull();
    });

    // ========== shobj_description ==========

    it('shobj_description returns null', () => {
        const result = one(`SELECT shobj_description(0, 'pg_database')`);
        expect(result.shobj_description).toBeNull();
    });

    // ========== pg_get_expr ==========

    it('pg_get_expr with two args returns null', () => {
        const result = one(`SELECT pg_get_expr(NULL, 0)`);
        expect(result.pg_get_expr).toBeNull();
    });

    it('pg_get_expr with three args returns null', () => {
        const result = one(`SELECT pg_get_expr(NULL, 0, true)`);
        expect(result.pg_get_expr).toBeNull();
    });

    // ========== pg_table_is_visible / pg_type_is_visible ==========

    it('pg_table_is_visible returns true', () => {
        const result = one(`SELECT pg_table_is_visible(0)`);
        expect(result.pg_table_is_visible).toBe(true);
    });

    it('pg_type_is_visible returns true', () => {
        const result = one(`SELECT pg_type_is_visible(0)`);
        expect(result.pg_type_is_visible).toBe(true);
    });

    // ========== current_database / version ==========

    it('current_database', () => {
        expect(one(`SELECT current_database()`)).toEqual({ current_database: 'pg_mem' });
    });

    it('version', () => {
        const result = one(`SELECT version()`);
        expect(result.version).toContain('PostgreSQL');
    });

    // ========== current_setting ==========

    it('current_setting server_version', () => {
        expect(one(`SELECT current_setting('server_version')`)).toEqual({ current_setting: '14.0' });
    });

    it('current_setting server_version_num', () => {
        expect(one(`SELECT current_setting('server_version_num')`)).toEqual({ current_setting: '140000' });
    });

    it('current_setting standard_conforming_strings', () => {
        expect(one(`SELECT current_setting('standard_conforming_strings')`)).toEqual({ current_setting: 'on' });
    });

    it('current_setting unknown key with missing_ok returns null', () => {
        expect(one(`SELECT current_setting('nonexistent', true)`)).toEqual({ current_setting: null });
    });

    it('current_setting unknown key without missing_ok throws', () => {
        expect(() => one(`SELECT current_setting('nonexistent')`)).toThrow(/unrecognized configuration parameter/);
    });

    it('current_setting unknown key with missing_ok=false throws', () => {
        expect(() => one(`SELECT current_setting('nonexistent', false)`)).toThrow(/unrecognized configuration parameter/);
    });

    // ========== pg_views ==========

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
});

describe('pg_type builtin types', () => {
    let db: IMemoryDb;
    let one: (str: string) => any;
    let many: (str: string) => any[];
    beforeEach(() => {
        db = newDb();
        one = db.public.one.bind(db.public);
        many = db.public.many.bind(db.public);
    });

    // Every type in the builtinTypes array should be present and queryable.
    // We test OID, typlen, typtype, and typcategory to catch copy-paste errors.

    const expectedTypes: Array<{
        typname: string;
        oid: number;
        typlen: number;
        typtype: string;
        typcategory: string;
    }> = [
        { typname: 'bool', oid: 16, typlen: 1, typtype: 'b', typcategory: 'B' },
        { typname: 'bytea', oid: 17, typlen: -1, typtype: 'b', typcategory: 'U' },
        { typname: 'char', oid: 18, typlen: 1, typtype: 'b', typcategory: 'S' },
        { typname: 'name', oid: 19, typlen: 64, typtype: 'b', typcategory: 'S' },
        { typname: 'int8', oid: 20, typlen: 8, typtype: 'b', typcategory: 'N' },
        { typname: 'int2', oid: 21, typlen: 2, typtype: 'b', typcategory: 'N' },
        { typname: 'int4', oid: 23, typlen: 4, typtype: 'b', typcategory: 'N' },
        { typname: 'text', oid: 25, typlen: -1, typtype: 'b', typcategory: 'S' },
        { typname: 'oid', oid: 26, typlen: 4, typtype: 'b', typcategory: 'N' },
        { typname: 'json', oid: 114, typlen: -1, typtype: 'b', typcategory: 'U' },
        { typname: 'xml', oid: 142, typlen: -1, typtype: 'b', typcategory: 'U' },
        { typname: 'point', oid: 600, typlen: 16, typtype: 'b', typcategory: 'G' },
        { typname: 'lseg', oid: 601, typlen: 32, typtype: 'b', typcategory: 'G' },
        { typname: 'path', oid: 602, typlen: -1, typtype: 'b', typcategory: 'G' },
        { typname: 'box', oid: 603, typlen: 32, typtype: 'b', typcategory: 'G' },
        { typname: 'polygon', oid: 604, typlen: -1, typtype: 'b', typcategory: 'G' },
        { typname: 'line', oid: 628, typlen: 24, typtype: 'b', typcategory: 'G' },
        { typname: 'float4', oid: 700, typlen: 4, typtype: 'b', typcategory: 'N' },
        { typname: 'float8', oid: 701, typlen: 8, typtype: 'b', typcategory: 'N' },
        { typname: 'circle', oid: 718, typlen: 24, typtype: 'b', typcategory: 'G' },
        { typname: 'money', oid: 790, typlen: 8, typtype: 'b', typcategory: 'N' },
        { typname: 'inet', oid: 869, typlen: -1, typtype: 'b', typcategory: 'I' },
        { typname: 'bpchar', oid: 1042, typlen: -1, typtype: 'b', typcategory: 'S' },
        { typname: 'varchar', oid: 1043, typlen: -1, typtype: 'b', typcategory: 'S' },
        { typname: 'date', oid: 1082, typlen: 4, typtype: 'b', typcategory: 'D' },
        { typname: 'time', oid: 1083, typlen: 8, typtype: 'b', typcategory: 'D' },
        { typname: 'timestamp', oid: 1114, typlen: 8, typtype: 'b', typcategory: 'D' },
        { typname: 'timestamptz', oid: 1184, typlen: 8, typtype: 'b', typcategory: 'D' },
        { typname: 'interval', oid: 1186, typlen: 16, typtype: 'b', typcategory: 'T' },
        { typname: 'timetz', oid: 1266, typlen: 12, typtype: 'b', typcategory: 'D' },
        { typname: 'numeric', oid: 1700, typlen: -1, typtype: 'b', typcategory: 'N' },
        { typname: 'regclass', oid: 2205, typlen: 4, typtype: 'b', typcategory: 'N' },
        { typname: 'regtype', oid: 2206, typlen: 4, typtype: 'b', typcategory: 'N' },
        { typname: 'record', oid: 2249, typlen: -1, typtype: 'p', typcategory: 'P' },
        { typname: 'uuid', oid: 2950, typlen: 16, typtype: 'b', typcategory: 'U' },
        { typname: 'jsonb', oid: 3802, typlen: -1, typtype: 'b', typcategory: 'U' },
    ];

    it('has all 36 builtin types', () => {
        const result = many(`SELECT typname FROM pg_catalog.pg_type`);
        expect(result.length).toBe(36);
    });

    for (const t of expectedTypes) {
        it(`${t.typname} has correct oid ${t.oid}`, () => {
            const result = one(`SELECT oid, typlen, typtype, typcategory FROM pg_catalog.pg_type WHERE typname = '${t.typname}'`);
            expect(result.oid).toBe(t.oid);
            expect(result.typlen).toBe(t.typlen);
            expect(result.typtype).toBe(t.typtype);
            expect(result.typcategory).toBe(t.typcategory);
        });
    }

    it('all types have typisdefined = true', () => {
        const result = many(`SELECT typname FROM pg_catalog.pg_type WHERE typisdefined = false`);
        expect(result).toEqual([]);
    });

    it('all OIDs are unique', () => {
        const result = many(`SELECT oid FROM pg_catalog.pg_type`);
        const oids = result.map(r => r.oid);
        expect(new Set(oids).size).toBe(oids.length);
    });

    // Category-level queries that ORMs commonly run

    it('numeric category has expected types', () => {
        const result = many(`SELECT typname FROM pg_catalog.pg_type WHERE typcategory = 'N' ORDER BY oid`);
        const names = result.map(r => r.typname);
        expect(names).toContain('int4');
        expect(names).toContain('int8');
        expect(names).toContain('float4');
        expect(names).toContain('float8');
        expect(names).toContain('numeric');
    });

    it('string category has expected types', () => {
        const result = many(`SELECT typname FROM pg_catalog.pg_type WHERE typcategory = 'S' ORDER BY oid`);
        const names = result.map(r => r.typname);
        expect(names).toContain('text');
        expect(names).toContain('varchar');
        expect(names).toContain('char');
        expect(names).toContain('bpchar');
        expect(names).toContain('name');
    });

    it('datetime category has expected types', () => {
        const result = many(`SELECT typname FROM pg_catalog.pg_type WHERE typcategory = 'D' ORDER BY oid`);
        const names = result.map(r => r.typname);
        expect(names).toContain('date');
        expect(names).toContain('time');
        expect(names).toContain('timestamp');
        expect(names).toContain('timestamptz');
        expect(names).toContain('timetz');
    });

    it('geometric category has expected types', () => {
        const result = many(`SELECT typname FROM pg_catalog.pg_type WHERE typcategory = 'G' ORDER BY oid`);
        const names = result.map(r => r.typname);
        expect(names).toContain('point');
        expect(names).toContain('line');
        expect(names).toContain('lseg');
        expect(names).toContain('box');
        expect(names).toContain('polygon');
        expect(names).toContain('circle');
    });

    it('record is pseudo-type (typtype p)', () => {
        const result = one(`SELECT typtype FROM pg_catalog.pg_type WHERE typname = 'record'`);
        expect(result.typtype).toBe('p');
    });

    it('preferred types are flagged correctly', () => {
        const result = many(`SELECT typname FROM pg_catalog.pg_type WHERE typispreferred = true ORDER BY oid`);
        const names = result.map(r => r.typname);
        expect(names).toContain('bool');
        expect(names).toContain('text');
        expect(names).toContain('float8');
        expect(names).toContain('inet');
        expect(names).toContain('timestamptz');
    });
});
