import { Types } from '../datatypes';
import { FunctionDefinition, QueryError } from '../interfaces';
import { DataType } from '../interfaces-private';

const knownSettings: Record<string, string> = {
    'server_version': '14.0',
    'server_version_num': '140000',
    'standard_conforming_strings': 'on',
};

export const systemFunctions: FunctionDefinition[] = [
    {
        // ugly hack...
        name: 'current_schema',
        returns: Types.text(),
        implementation: () => 'public',
    },
    {
        name: 'obj_description',
        args: [Types.regclass, Types.text()],
        returns: Types.text(),
        allowNullArguments: true,
        implementation: () => null,
    },
    {
        name: 'obj_description',
        args: [Types.regclass],
        returns: Types.text(),
        allowNullArguments: true,
        implementation: () => null,
    },
    {
        name: 'shobj_description',
        args: [Types.regclass, Types.text()],
        returns: Types.text(),
        allowNullArguments: true,
        implementation: () => null,
    },
    {
        name: 'pg_get_expr',
        args: [DataType.text, Types.regclass],
        returns: Types.text(),
        allowNullArguments: true,
        implementation: () => null,
    },
    {
        name: 'pg_get_expr',
        args: [DataType.text, Types.regclass, DataType.bool],
        returns: Types.text(),
        allowNullArguments: true,
        implementation: () => null,
    },
    {
        name: 'pg_table_is_visible',
        args: [Types.regclass],
        returns: DataType.bool,
        implementation: () => true,
    },
    {
        name: 'pg_type_is_visible',
        args: [Types.regclass],
        returns: DataType.bool,
        implementation: () => true,
    },
    {
        name: 'current_database',
        returns: Types.text(),
        implementation: () => 'pg_mem',
    },
    {
        name: 'version',
        returns: Types.text(),
        implementation: () => 'PostgreSQL 14.0 (pg-mem)',
    },
    {
        name: 'current_setting',
        args: [DataType.text],
        returns: Types.text(),
        allowNullArguments: true,
        implementation: (name: string) => {
            const val = knownSettings[name];
            if (val !== undefined) {
                return val;
            }
            throw new QueryError(`unrecognized configuration parameter "${name}"`, '42704');
        },
    },
    {
        name: 'current_setting',
        args: [DataType.text, DataType.bool],
        returns: Types.text(),
        allowNullArguments: true,
        implementation: (name: string, missingOk: boolean) => {
            const val = knownSettings[name];
            if (val !== undefined) {
                return val;
            }
            if (missingOk) {
                return null;
            }
            throw new QueryError(`unrecognized configuration parameter "${name}"`, '42704');
        },
    },
]
