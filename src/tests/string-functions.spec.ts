import { describe, it, beforeEach, expect } from 'bun:test';

import { newDb } from '../db';
import { IMemoryDb } from '../interfaces';

describe('String functions', () => {
    let db: IMemoryDb;
    let many: (str: string) => any[];
    let one: (str: string) => any;
    beforeEach(() => {
        db = newDb();
        many = db.public.many.bind(db.public);
        one = db.public.one.bind(db.public);
    });

    it('length', () => {
        expect(one(`SELECT length('hello')`)).toEqual({ length: 5 });
    });

    it('length empty', () => {
        expect(one(`SELECT length('')`)).toEqual({ length: 0 });
    });

    it('char_length', () => {
        expect(one(`SELECT char_length('hello')`)).toEqual({ char_length: 5 });
    });

    it('character_length', () => {
        expect(one(`SELECT character_length('abc')`)).toEqual({ character_length: 3 });
    });

    it('octet_length', () => {
        expect(one(`SELECT octet_length('hello')`)).toEqual({ octet_length: 5 });
    });

    it('trim', () => {
        expect(one(`SELECT trim('  hello  ')`)).toEqual({ trim: 'hello' });
    });

    it('btrim no chars', () => {
        expect(one(`SELECT btrim('  hello  ')`)).toEqual({ btrim: 'hello' });
    });

    it('btrim with chars', () => {
        expect(one(`SELECT btrim('xxhelloxx', 'x')`)).toEqual({ btrim: 'hello' });
    });

    it('ltrim', () => {
        expect(one(`SELECT ltrim('  hello')`)).toEqual({ ltrim: 'hello' });
    });

    it('ltrim with chars', () => {
        expect(one(`SELECT ltrim('xxhello', 'x')`)).toEqual({ ltrim: 'hello' });
    });

    it('rtrim', () => {
        expect(one(`SELECT rtrim('hello  ')`)).toEqual({ rtrim: 'hello' });
    });

    it('rtrim with chars', () => {
        expect(one(`SELECT rtrim('helloxx', 'x')`)).toEqual({ rtrim: 'hello' });
    });

    it('replace', () => {
        expect(one(`SELECT replace('hello world', 'world', 'pg-mem')`)).toEqual({ replace: 'hello pg-mem' });
    });

    it('replace all occurrences', () => {
        expect(one(`SELECT replace('aabbcc', 'b', 'x')`)).toEqual({ replace: 'aaxxcc' });
    });

    it('split_part', () => {
        expect(one(`SELECT split_part('abc~@~def~@~ghi', '~@~', 2)`)).toEqual({ split_part: 'def' });
    });

    it('split_part out of range returns empty', () => {
        expect(one(`SELECT split_part('a.b', '.', 5)`)).toEqual({ split_part: '' });
    });

    it('strpos found', () => {
        expect(one(`SELECT strpos('hello', 'lo')`)).toEqual({ strpos: 4 });
    });

    it('strpos not found', () => {
        expect(one(`SELECT strpos('hello', 'xyz')`)).toEqual({ strpos: 0 });
    });

    it('repeat', () => {
        expect(one(`SELECT repeat('ab', 3)`)).toEqual({ repeat: 'ababab' });
    });

    it('repeat 0', () => {
        expect(one(`SELECT repeat('ab', 0)`)).toEqual({ repeat: '' });
    });

    it('reverse', () => {
        expect(one(`SELECT reverse('hello')`)).toEqual({ reverse: 'olleh' });
    });

    it('left', () => {
        expect(one(`SELECT left('hello', 3)`)).toEqual({ left: 'hel' });
    });

    it('right', () => {
        expect(one(`SELECT right('hello', 3)`)).toEqual({ right: 'llo' });
    });

    it('substr 2 args', () => {
        expect(one(`SELECT substr('hello', 2)`)).toEqual({ substr: 'ello' });
    });

    it('substr 3 args', () => {
        expect(one(`SELECT substr('hello', 2, 3)`)).toEqual({ substr: 'ell' });
    });

    it('chr', () => {
        expect(one(`SELECT chr(65)`)).toEqual({ chr: 'A' });
    });

    it('ascii', () => {
        expect(one(`SELECT ascii('A')`)).toEqual({ ascii: 65 });
    });

    it('initcap', () => {
        expect(one(`SELECT initcap('hello world')`)).toEqual({ initcap: 'Hello World' });
    });

    it('lpad default fill', () => {
        expect(one(`SELECT lpad('hi', 5)`)).toEqual({ lpad: '   hi' });
    });

    it('lpad custom fill', () => {
        expect(one(`SELECT lpad('hi', 5, 'xy')`)).toEqual({ lpad: 'xyxhi' });
    });

    it('rpad default fill', () => {
        expect(one(`SELECT rpad('hi', 5)`)).toEqual({ rpad: 'hi   ' });
    });

    it('rpad custom fill', () => {
        expect(one(`SELECT rpad('hi', 5, 'xy')`)).toEqual({ rpad: 'hixyx' });
    });

    it('translate', () => {
        expect(one(`SELECT translate('12345', '143', 'ax')`)).toEqual({ translate: 'a2x5' });
    });

    it('starts_with true', () => {
        expect(one(`SELECT starts_with('hello', 'hel')`)).toEqual({ starts_with: true });
    });

    it('starts_with false', () => {
        expect(one(`SELECT starts_with('hello', 'xyz')`)).toEqual({ starts_with: false });
    });

    it('md5', () => {
        expect(one(`SELECT md5('hello')`)).toEqual({ md5: '5d41402abc4b2a76b9719d911017c592' });
    });

    it('regexp_replace basic', () => {
        expect(one(`SELECT regexp_replace('foobarbaz', 'b..', 'X')`)).toEqual({ regexp_replace: 'fooXbaz' });
    });

    it('regexp_replace with flags', () => {
        expect(one(`SELECT regexp_replace('foobarbaz', 'b..', 'X', 'g')`)).toEqual({ regexp_replace: 'fooXX' });
    });

    it('format %s', () => {
        expect(one(`SELECT format('Hello %s', 'World')`)).toEqual({ format: 'Hello World' });
    });

    it('format %I', () => {
        expect(one(`SELECT format('SELECT * FROM %I', 'my table')`)).toEqual({ format: 'SELECT * FROM "my table"' });
    });
});
