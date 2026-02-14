import { DataType, FunctionDefinition } from "../interfaces";

function gcd(a: number, b: number): number {
    a = Math.abs(a);
    b = Math.abs(b);
    while (b) {
        [a, b] = [b, a % b];
    }
    return a;
}

export const numberFunctions: FunctionDefinition[] = [
    {
        name: 'greatest',
        args: [DataType.integer],
        argsVariadic: DataType.integer,
        returns: DataType.integer,
        implementation: (...args: number[]) => Math.max(...args),
    },
    {
        name: 'greatest',
        args: [DataType.float],
        argsVariadic: DataType.float,
        returns: DataType.float,
        implementation: (...args: number[]) => Math.max(...args),
    },
    {
        name: 'least',
        args: [DataType.integer],
        argsVariadic: DataType.integer,
        returns: DataType.integer,
        implementation: (...args: number[]) => Math.min(...args),
    },
    {
        name: 'least',
        args: [DataType.float],
        argsVariadic: DataType.float,
        returns: DataType.float,
        implementation: (...args: number[]) => Math.min(...args),
    },

    // === abs ===
    {
        name: 'abs',
        args: [DataType.integer],
        returns: DataType.integer,
        implementation: (x: number) => Math.abs(x),
    },
    {
        name: 'abs',
        args: [DataType.float],
        returns: DataType.float,
        implementation: (x: number) => Math.abs(x),
    },

    // === ceil / ceiling / floor ===
    {
        name: 'ceil',
        args: [DataType.float],
        returns: DataType.float,
        implementation: (x: number) => Math.ceil(x),
    },
    {
        name: 'ceiling',
        args: [DataType.float],
        returns: DataType.float,
        implementation: (x: number) => Math.ceil(x),
    },
    {
        name: 'floor',
        args: [DataType.float],
        returns: DataType.float,
        implementation: (x: number) => Math.floor(x),
    },

    // === round / trunc ===
    {
        name: 'round',
        args: [DataType.float],
        returns: DataType.float,
        implementation: (x: number) => Math.round(x),
    },
    {
        name: 'round',
        args: [DataType.float, DataType.integer],
        returns: DataType.float,
        implementation: (x: number, s: number) => {
            const factor = Math.pow(10, s);
            return Math.round(x * factor) / factor;
        },
    },
    {
        name: 'round',
        args: [DataType.integer],
        returns: DataType.integer,
        implementation: (x: number) => Math.round(x),
    },
    {
        name: 'trunc',
        args: [DataType.float],
        returns: DataType.float,
        implementation: (x: number) => Math.trunc(x),
    },
    {
        name: 'trunc',
        args: [DataType.float, DataType.integer],
        returns: DataType.float,
        implementation: (x: number, s: number) => {
            const factor = Math.pow(10, s);
            return Math.trunc(x * factor) / factor;
        },
    },

    // === roots & powers ===
    {
        name: 'sqrt',
        args: [DataType.float],
        returns: DataType.float,
        implementation: (x: number) => Math.sqrt(x),
    },
    {
        name: 'cbrt',
        args: [DataType.float],
        returns: DataType.float,
        implementation: (x: number) => Math.cbrt(x),
    },
    {
        name: 'power',
        args: [DataType.float, DataType.float],
        returns: DataType.float,
        implementation: (x: number, y: number) => Math.pow(x, y),
    },

    // === logarithms & exponential ===
    {
        name: 'exp',
        args: [DataType.float],
        returns: DataType.float,
        implementation: (x: number) => Math.exp(x),
    },
    {
        name: 'ln',
        args: [DataType.float],
        returns: DataType.float,
        implementation: (x: number) => Math.log(x),
    },
    {
        name: 'log',
        args: [DataType.float],
        returns: DataType.float,
        implementation: (x: number) => Math.log10(x),
    },
    {
        name: 'log10',
        args: [DataType.float],
        returns: DataType.float,
        implementation: (x: number) => Math.log10(x),
    },

    // === modulo & sign ===
    {
        name: 'mod',
        args: [DataType.integer, DataType.integer],
        returns: DataType.integer,
        implementation: (x: number, y: number) => x % y,
    },
    {
        name: 'mod',
        args: [DataType.float, DataType.float],
        returns: DataType.float,
        implementation: (x: number, y: number) => x % y,
    },
    {
        name: 'sign',
        args: [DataType.float],
        returns: DataType.float,
        implementation: (x: number) => Math.sign(x),
    },
    {
        name: 'sign',
        args: [DataType.integer],
        returns: DataType.integer,
        implementation: (x: number) => Math.sign(x),
    },

    // === random & pi ===
    {
        name: 'random',
        returns: DataType.float,
        impure: true,
        implementation: () => Math.random(),
    },
    {
        name: 'pi',
        returns: DataType.float,
        implementation: () => Math.PI,
    },

    // === trigonometric conversion ===
    {
        name: 'degrees',
        args: [DataType.float],
        returns: DataType.float,
        implementation: (rad: number) => rad * (180 / Math.PI),
    },
    {
        name: 'radians',
        args: [DataType.float],
        returns: DataType.float,
        implementation: (deg: number) => deg * (Math.PI / 180),
    },

    // === integer division ===
    {
        name: 'div',
        args: [DataType.integer, DataType.integer],
        returns: DataType.integer,
        implementation: (x: number, y: number) => Math.trunc(x / y),
    },

    // === gcd & lcm ===
    {
        name: 'gcd',
        args: [DataType.integer, DataType.integer],
        returns: DataType.integer,
        implementation: (a: number, b: number) => gcd(a, b),
    },
    {
        name: 'lcm',
        args: [DataType.integer, DataType.integer],
        returns: DataType.integer,
        implementation: (a: number, b: number) => {
            if (a === 0 && b === 0) return 0;
            return Math.abs(a * b) / gcd(a, b);
        },
    },
]
