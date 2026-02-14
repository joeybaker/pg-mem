import { describe, it, beforeEach, expect } from 'bun:test';

import { newDb } from '../db';
import { IMemoryDb } from '../interfaces';

describe('JSON functions', () => {
    let db: IMemoryDb;
    let one: (str: string) => any;
    beforeEach(() => {
        db = newDb();
        one = db.public.one.bind(db.public);
    });

    it('jsonb_build_object', () => {
        expect(one(`SELECT jsonb_build_object('"a"'::jsonb, '1'::jsonb, '"b"'::jsonb, '2'::jsonb)`))
            .toEqual({ jsonb_build_object: { a: 1, b: 2 } });
    });

    it('jsonb_build_array', () => {
        expect(one(`SELECT jsonb_build_array('1'::jsonb, '2'::jsonb, '3'::jsonb)`))
            .toEqual({ jsonb_build_array: [1, 2, 3] });
    });

    it('jsonb_typeof object', () => {
        expect(one(`SELECT jsonb_typeof('{"a":1}'::jsonb)`))
            .toEqual({ jsonb_typeof: 'object' });
    });

    it('jsonb_typeof array', () => {
        expect(one(`SELECT jsonb_typeof('[1,2]'::jsonb)`))
            .toEqual({ jsonb_typeof: 'array' });
    });

    it('jsonb_typeof number', () => {
        expect(one(`SELECT jsonb_typeof('42'::jsonb)`))
            .toEqual({ jsonb_typeof: 'number' });
    });

    it('jsonb_typeof string', () => {
        expect(one(`SELECT jsonb_typeof('"hello"'::jsonb)`))
            .toEqual({ jsonb_typeof: 'string' });
    });

    it('jsonb_typeof boolean', () => {
        expect(one(`SELECT jsonb_typeof('true'::jsonb)`))
            .toEqual({ jsonb_typeof: 'boolean' });
    });

    it('jsonb_strip_nulls', () => {
        expect(one(`SELECT jsonb_strip_nulls('{"a":1,"b":null,"c":3}'::jsonb)`))
            .toEqual({ jsonb_strip_nulls: { a: 1, c: 3 } });
    });

    it('jsonb_array_length', () => {
        expect(one(`SELECT jsonb_array_length('[1,2,3]'::jsonb)`))
            .toEqual({ jsonb_array_length: 3 });
    });

    it('json_array_length', () => {
        expect(one(`SELECT json_array_length('[1,2,3]'::json)`))
            .toEqual({ json_array_length: 3 });
    });

    it('jsonb_pretty', () => {
        const result = one(`SELECT jsonb_pretty('{"a":1}'::jsonb)`);
        expect(result.jsonb_pretty).toContain('"a": 1');
    });

    it('jsonb_extract_path', () => {
        expect(one(`SELECT jsonb_extract_path('{"a":{"b":1}}'::jsonb, 'a', 'b')`))
            .toEqual({ jsonb_extract_path: 1 });
    });

    it('jsonb_extract_path_text', () => {
        expect(one(`SELECT jsonb_extract_path_text('{"a":{"b":1}}'::jsonb, 'a', 'b')`))
            .toEqual({ jsonb_extract_path_text: '1' });
    });
});
