import { describe, it, beforeEach, expect } from 'bun:test';

import { newDb } from '../db';
import { IMemoryDb } from '../interfaces';

describe('Aggregation functions', () => {
    let db: IMemoryDb;
    let many: (str: string) => any[];
    let one: (str: string) => any;
    let none: (str: string) => void;
    beforeEach(() => {
        db = newDb();
        many = db.public.many.bind(db.public);
        one = db.public.one.bind(db.public);
        none = db.public.none.bind(db.public);
    });

    describe('string_agg', () => {
        it('basic', () => {
            expect(many(`select string_agg(col, ',') from (values ('a'), ('b'), ('c')) as t(col)`))
                .toEqual([{ string_agg: 'a,b,c' }]);
        });

        it('with custom delimiter', () => {
            expect(many(`select string_agg(col, ' - ') from (values ('hello'), ('world')) as t(col)`))
                .toEqual([{ string_agg: 'hello - world' }]);
        });

        it('skips nulls', () => {
            expect(many(`create table test(v text);
                insert into test values ('a'), (null), ('b');
                select string_agg(v, ',') from test`))
                .toEqual([{ string_agg: 'a,b' }]);
        });

        it('returns null for empty input', () => {
            expect(many(`create table test(v text);
                select string_agg(v, ',') from test`))
                .toEqual([{ string_agg: null }]);
        });

        it('works with GROUP BY', () => {
            expect(many(`create table test(grp int, v text);
                insert into test values (1, 'a'), (1, 'b'), (2, 'c');
                select grp, string_agg(v, ',') from test group by grp`))
                .toEqual([
                    { grp: 1, string_agg: 'a,b' },
                    { grp: 2, string_agg: 'c' },
                ]);
        });

        it('works with DISTINCT', () => {
            expect(many(`select string_agg(distinct col, ',') from (values ('a'), ('b'), ('a'), ('c')) as t(col)`))
                .toEqual([{ string_agg: 'a,b,c' }]);
        });
    });

    describe('every (alias for bool_and)', () => {
        it('all true', () => {
            expect(many(`select every(a) from (values (true), (true)) as t(a)`))
                .toEqual([{ every: true }]);
        });

        it('some false', () => {
            expect(many(`select every(a) from (values (true), (false)) as t(a)`))
                .toEqual([{ every: false }]);
        });
    });

    describe('bit_and / bit_or', () => {
        it('bit_and', () => {
            expect(many(`select bit_and(v) from (values (12), (10)) as t(v)`))
                .toEqual([{ bit_and: 8 }]); // 1100 & 1010 = 1000
        });

        it('bit_or', () => {
            expect(many(`select bit_or(v) from (values (12), (10)) as t(v)`))
                .toEqual([{ bit_or: 14 }]); // 1100 | 1010 = 1110
        });

        it('bit_and returns null for empty', () => {
            expect(many(`create table test(v int);
                select bit_and(v) from test`))
                .toEqual([{ bit_and: null }]);
        });
    });

    describe('json_object_agg / jsonb_object_agg', () => {
        it('jsonb_object_agg', () => {
            expect(many(`select jsonb_object_agg(k, v) from (values ('a', 1), ('b', 2)) as t(k, v)`))
                .toEqual([{ jsonb_object_agg: { a: 1, b: 2 } }]);
        });

        it('json_object_agg', () => {
            expect(many(`select json_object_agg(k, v) from (values ('a', 1), ('b', 2)) as t(k, v)`))
                .toEqual([{ json_object_agg: { a: 1, b: 2 } }]);
        });
    });
});
