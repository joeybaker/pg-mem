import { DataType, FunctionDefinition } from '../interfaces-private';
import { JSON_NIL } from '../execution/clean-results';

function isJsonNull(v: any): boolean {
    return v === null || v === undefined || v === JSON_NIL;
}

function deepStripNulls(obj: any): any {
    if (isJsonNull(obj)) {
        return obj;
    }
    if (Array.isArray(obj)) {
        return obj.map(deepStripNulls);
    }
    if (typeof obj === 'object') {
        const result: any = {};
        for (const [k, v] of Object.entries(obj)) {
            if (!isJsonNull(v)) {
                result[k] = deepStripNulls(v);
            }
        }
        return result;
    }
    return obj;
}

function extractPath(obj: any, ...path: string[]): any {
    let current = obj;
    for (const key of path) {
        if (current === null || current === undefined) {
            return null;
        }
        if (typeof current === 'object') {
            current = current[key];
        } else {
            return null;
        }
    }
    return current ?? null;
}

function deepSet(target: any, path: string[], value: any, createMissing: boolean): any {
    if (path.length === 0) {
        return value;
    }
    const [head, ...rest] = path;
    const obj = target != null ? (typeof target === 'object' ? { ...target } : target) : {};
    if (Array.isArray(obj)) {
        const arr = [...obj];
        const idx = parseInt(head, 10);
        if (isNaN(idx)) {
            return arr;
        }
        if (idx >= 0 && idx < arr.length) {
            arr[idx] = rest.length === 0 ? value : deepSet(arr[idx], rest, value, createMissing);
        } else if (createMissing) {
            while (arr.length <= idx) {
                arr.push(null);
            }
            arr[idx] = rest.length === 0 ? value : deepSet(null, rest, value, createMissing);
        }
        return arr;
    }
    if (typeof obj === 'object' && obj !== null) {
        if (head in obj || createMissing) {
            obj[head] = rest.length === 0 ? value : deepSet(obj[head], rest, value, createMissing);
        }
        return obj;
    }
    return target;
}

export const jsonFunctions: FunctionDefinition[] = [
    // === build object/array ===
    {
        name: 'jsonb_build_object',
        args: [],
        argsVariadic: DataType.jsonb,
        returns: DataType.jsonb,
        allowNullArguments: true,
        implementation: (...args: any[]) => {
            const result: any = {};
            for (let i = 0; i < args.length; i += 2) {
                result[String(args[i])] = args[i + 1] ?? null;
            }
            return result;
        },
    },
    {
        name: 'json_build_object',
        args: [],
        argsVariadic: DataType.json,
        returns: DataType.json,
        allowNullArguments: true,
        implementation: (...args: any[]) => {
            const result: any = {};
            for (let i = 0; i < args.length; i += 2) {
                result[String(args[i])] = args[i + 1] ?? null;
            }
            return result;
        },
    },
    {
        name: 'jsonb_build_array',
        args: [],
        argsVariadic: DataType.jsonb,
        returns: DataType.jsonb,
        allowNullArguments: true,
        implementation: (...args: any[]) => args,
    },
    {
        name: 'json_build_array',
        args: [],
        argsVariadic: DataType.json,
        returns: DataType.json,
        allowNullArguments: true,
        implementation: (...args: any[]) => args,
    },

    // === to_json / to_jsonb ===
    {
        name: 'to_json',
        args: [DataType.json],
        returns: DataType.json,
        implementation: (x: any) => x,
    },
    {
        name: 'to_jsonb',
        args: [DataType.jsonb],
        returns: DataType.jsonb,
        implementation: (x: any) => x,
    },

    // === typeof ===
    {
        name: 'jsonb_typeof',
        args: [DataType.jsonb],
        returns: DataType.text,
        implementation: (x: any) => {
            if (isJsonNull(x)) {
                return 'null';
            }
            if (Array.isArray(x)) {
                return 'array';
            }
            const t = typeof x;
            if (t === 'object') return 'object';
            if (t === 'number') return 'number';
            if (t === 'boolean') return 'boolean';
            return 'string';
        },
    },

    // === jsonb_set ===
    {
        name: 'jsonb_set',
        args: [DataType.jsonb, DataType.text, DataType.jsonb],
        returns: DataType.jsonb,
        implementation: (target: any, path: string[], value: any) => {
            return deepSet(target, path, value, true);
        },
    },
    {
        name: 'jsonb_set',
        args: [DataType.jsonb, DataType.text, DataType.jsonb, DataType.bool],
        returns: DataType.jsonb,
        implementation: (target: any, path: string[], value: any, createMissing: boolean) => {
            return deepSet(target, path, value, createMissing);
        },
    },

    // === strip nulls ===
    {
        name: 'jsonb_strip_nulls',
        args: [DataType.jsonb],
        returns: DataType.jsonb,
        implementation: (x: any) => deepStripNulls(x),
    },
    {
        name: 'json_strip_nulls',
        args: [DataType.json],
        returns: DataType.json,
        implementation: (x: any) => deepStripNulls(x),
    },

    // === array_length ===
    {
        name: 'json_array_length',
        args: [DataType.json],
        returns: DataType.integer,
        implementation: (x: any) => {
            if (!Array.isArray(x)) {
                throw new Error('cannot get array length of a non-array');
            }
            return x.length;
        },
    },
    {
        name: 'jsonb_array_length',
        args: [DataType.jsonb],
        returns: DataType.integer,
        implementation: (x: any) => {
            if (!Array.isArray(x)) {
                throw new Error('cannot get array length of a non-array');
            }
            return x.length;
        },
    },

    // === jsonb_pretty ===
    {
        name: 'jsonb_pretty',
        args: [DataType.jsonb],
        returns: DataType.text,
        implementation: (x: any) => JSON.stringify(x, null, 2),
    },

    // === extract path ===
    {
        name: 'json_extract_path',
        args: [DataType.json],
        argsVariadic: DataType.text,
        returns: DataType.json,
        implementation: (obj: any, ...path: string[]) => extractPath(obj, ...path),
    },
    {
        name: 'jsonb_extract_path',
        args: [DataType.jsonb],
        argsVariadic: DataType.text,
        returns: DataType.jsonb,
        implementation: (obj: any, ...path: string[]) => extractPath(obj, ...path),
    },
    {
        name: 'json_extract_path_text',
        args: [DataType.json],
        argsVariadic: DataType.text,
        returns: DataType.text,
        implementation: (obj: any, ...path: string[]) => {
            const val = extractPath(obj, ...path);
            return val === null ? null : String(val);
        },
    },
    {
        name: 'jsonb_extract_path_text',
        args: [DataType.jsonb],
        argsVariadic: DataType.text,
        returns: DataType.text,
        implementation: (obj: any, ...path: string[]) => {
            const val = extractPath(obj, ...path);
            return val === null ? null : String(val);
        },
    },
]
