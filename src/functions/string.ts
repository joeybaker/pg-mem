import { DataType, FunctionDefinition } from '../interfaces-private';

function stripChars(str: string, chars: string, side: 'both' | 'left' | 'right'): string {
    const escaped = chars.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&');
    const charClass = `[${escaped}]`;
    if (side === 'left' || side === 'both') {
        str = str.replace(new RegExp(`^${charClass}+`), '');
    }
    if (side === 'right' || side === 'both') {
        str = str.replace(new RegExp(`${charClass}+$`), '');
    }
    return str;
}

export const stringFunctions: FunctionDefinition[] = [
    {
        name: 'lower',
        args: [DataType.text],
        returns: DataType.text,
        implementation: (x: string) => x?.toLowerCase(),
    },
    {
        name: 'upper',
        args: [DataType.text],
        returns: DataType.text,
        implementation: (x: string) => x?.toUpperCase(),
    },
    {
        name: 'concat',
        args: [DataType.text],
        argsVariadic: DataType.text,
        returns: DataType.text,
        allowNullArguments: true,
        implementation: (...x: string[]) => x?.join(''),
    },
    {
        name: 'concat_ws',
        args: [DataType.text],
        argsVariadic: DataType.text,
        returns: DataType.text,
        allowNullArguments: true,
        implementation: (separator: string, ...x: string[]) => x?.join(separator),
    },

    // === length functions ===
    {
        name: 'length',
        args: [DataType.text],
        returns: DataType.integer,
        implementation: (x: string) => x.length,
    },
    {
        name: 'char_length',
        args: [DataType.text],
        returns: DataType.integer,
        implementation: (x: string) => x.length,
    },
    {
        name: 'character_length',
        args: [DataType.text],
        returns: DataType.integer,
        implementation: (x: string) => x.length,
    },
    {
        name: 'octet_length',
        args: [DataType.text],
        returns: DataType.integer,
        implementation: (x: string) => Buffer.byteLength(x, 'utf8'),
    },

    // === trim functions ===
    {
        name: 'trim',
        args: [DataType.text],
        returns: DataType.text,
        implementation: (x: string) => x.trim(),
    },
    {
        name: 'btrim',
        args: [DataType.text],
        returns: DataType.text,
        implementation: (x: string) => x.trim(),
    },
    {
        name: 'btrim',
        args: [DataType.text, DataType.text],
        returns: DataType.text,
        implementation: (x: string, chars: string) => stripChars(x, chars, 'both'),
    },
    {
        name: 'ltrim',
        args: [DataType.text],
        returns: DataType.text,
        implementation: (x: string) => x.trimStart(),
    },
    {
        name: 'ltrim',
        args: [DataType.text, DataType.text],
        returns: DataType.text,
        implementation: (x: string, chars: string) => stripChars(x, chars, 'left'),
    },
    {
        name: 'rtrim',
        args: [DataType.text],
        returns: DataType.text,
        implementation: (x: string) => x.trimEnd(),
    },
    {
        name: 'rtrim',
        args: [DataType.text, DataType.text],
        returns: DataType.text,
        implementation: (x: string, chars: string) => stripChars(x, chars, 'right'),
    },

    // === search & replace ===
    {
        name: 'replace',
        args: [DataType.text, DataType.text, DataType.text],
        returns: DataType.text,
        implementation: (str: string, from: string, to: string) => str.split(from).join(to),
    },
    {
        name: 'split_part',
        args: [DataType.text, DataType.text, DataType.integer],
        returns: DataType.text,
        implementation: (str: string, delim: string, field: number) => {
            const parts = str.split(delim);
            return parts[field - 1] ?? '';
        },
    },
    {
        name: 'strpos',
        args: [DataType.text, DataType.text],
        returns: DataType.integer,
        implementation: (str: string, sub: string) => {
            const idx = str.indexOf(sub);
            return idx === -1 ? 0 : idx + 1;
        },
    },
    {
        name: 'regexp_replace',
        args: [DataType.text, DataType.text, DataType.text],
        returns: DataType.text,
        implementation: (str: string, pattern: string, replacement: string) => {
            return str.replace(new RegExp(pattern), replacement);
        },
    },
    {
        name: 'regexp_replace',
        args: [DataType.text, DataType.text, DataType.text, DataType.text],
        returns: DataType.text,
        implementation: (str: string, pattern: string, replacement: string, flags: string) => {
            return str.replace(new RegExp(pattern, flags), replacement);
        },
    },

    // === string manipulation ===
    {
        name: 'repeat',
        args: [DataType.text, DataType.integer],
        returns: DataType.text,
        implementation: (x: string, n: number) => n < 0 ? '' : x.repeat(n),
    },
    {
        name: 'reverse',
        args: [DataType.text],
        returns: DataType.text,
        implementation: (x: string) => x.split('').reverse().join(''),
    },
    {
        name: 'left',
        args: [DataType.text, DataType.integer],
        returns: DataType.text,
        implementation: (x: string, n: number) => n >= 0 ? x.slice(0, n) : x.slice(0, n),
    },
    {
        name: 'right',
        args: [DataType.text, DataType.integer],
        returns: DataType.text,
        implementation: (x: string, n: number) => n >= 0 ? x.slice(-n || x.length) : x.slice(-n),
    },
    {
        name: 'substr',
        args: [DataType.text, DataType.integer],
        returns: DataType.text,
        implementation: (x: string, start: number) => x.substring(start - 1),
    },
    {
        name: 'substr',
        args: [DataType.text, DataType.integer, DataType.integer],
        returns: DataType.text,
        implementation: (x: string, start: number, count: number) => x.substring(start - 1, start - 1 + count),
    },
    {
        name: 'substring',
        args: [DataType.text, DataType.integer],
        returns: DataType.text,
        implementation: (x: string, start: number) => x.substring(start - 1),
    },
    {
        name: 'substring',
        args: [DataType.text, DataType.integer, DataType.integer],
        returns: DataType.text,
        implementation: (x: string, start: number, count: number) => x.substring(start - 1, start - 1 + count),
    },

    // === character functions ===
    {
        name: 'chr',
        args: [DataType.integer],
        returns: DataType.text,
        implementation: (n: number) => String.fromCharCode(n),
    },
    {
        name: 'ascii',
        args: [DataType.text],
        returns: DataType.integer,
        implementation: (x: string) => x.charCodeAt(0),
    },

    // === padding & casing ===
    {
        name: 'initcap',
        args: [DataType.text],
        returns: DataType.text,
        implementation: (x: string) => x.replace(/\b\w/g, c => c.toUpperCase()),
    },
    {
        name: 'lpad',
        args: [DataType.text, DataType.integer],
        returns: DataType.text,
        implementation: (x: string, len: number) => x.padStart(len),
    },
    {
        name: 'lpad',
        args: [DataType.text, DataType.integer, DataType.text],
        returns: DataType.text,
        implementation: (x: string, len: number, fill: string) => x.padStart(len, fill),
    },
    {
        name: 'rpad',
        args: [DataType.text, DataType.integer],
        returns: DataType.text,
        implementation: (x: string, len: number) => x.padEnd(len),
    },
    {
        name: 'rpad',
        args: [DataType.text, DataType.integer, DataType.text],
        returns: DataType.text,
        implementation: (x: string, len: number, fill: string) => x.padEnd(len, fill),
    },

    // === translate ===
    {
        name: 'translate',
        args: [DataType.text, DataType.text, DataType.text],
        returns: DataType.text,
        implementation: (str: string, from: string, to: string) => {
            let result = '';
            for (const ch of str) {
                const idx = from.indexOf(ch);
                if (idx === -1) {
                    result += ch;
                } else if (idx < to.length) {
                    result += to[idx];
                }
                // if idx >= to.length, character is deleted (PG behavior)
            }
            return result;
        },
    },

    // === boolean check ===
    {
        name: 'starts_with',
        args: [DataType.text, DataType.text],
        returns: DataType.bool,
        implementation: (str: string, prefix: string) => str.startsWith(prefix),
    },

    // === hashing ===
    {
        name: 'md5',
        args: [DataType.text],
        returns: DataType.text,
        implementation: (x: string) => {
            const crypto = require('crypto');
            return crypto.createHash('md5').update(x).digest('hex');
        },
    },

    // === encode/decode ===
    {
        name: 'encode',
        args: [DataType.bytea, DataType.text],
        returns: DataType.text,
        implementation: (data: Buffer, format: string) => {
            if (format === 'base64') {
                return Buffer.from(data).toString('base64');
            }
            if (format === 'hex') {
                return Buffer.from(data).toString('hex');
            }
            if (format === 'escape') {
                return Buffer.from(data).toString('ascii');
            }
            throw new Error(`Unrecognized encoding: ${format}`);
        },
    },
    {
        name: 'decode',
        args: [DataType.text, DataType.text],
        returns: DataType.bytea,
        implementation: (data: string, format: string) => {
            if (format === 'base64') {
                return Buffer.from(data, 'base64');
            }
            if (format === 'hex') {
                return Buffer.from(data, 'hex');
            }
            if (format === 'escape') {
                return Buffer.from(data, 'ascii');
            }
            throw new Error(`Unrecognized encoding: ${format}`);
        },
    },

    // === format ===
    {
        name: 'format',
        args: [DataType.text],
        argsVariadic: DataType.text,
        returns: DataType.text,
        allowNullArguments: true,
        implementation: (fmt: string, ...args: any[]) => {
            let i = 0;
            return fmt.replace(/%(?:([0-9]+)\$)?([sIL%])/g, (_match, pos, type) => {
                if (type === '%') {
                    return '%';
                }
                const argIdx = pos ? parseInt(pos, 10) - 1 : i++;
                const val = args[argIdx];
                switch (type) {
                    case 's':
                        return val == null ? '' : String(val);
                    case 'I':
                        // identifier quoting
                        return `"${String(val).replace(/"/g, '""')}"`;
                    case 'L':
                        // literal quoting
                        return val == null ? 'NULL' : `'${String(val).replace(/'/g, "''")}'`;
                    default:
                        return _match;
                }
            });
        },
    },
]
