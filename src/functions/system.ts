import { Types } from '../datatypes';
import { FunctionDefinition } from '../interfaces';
import { DataType } from '../interfaces-private';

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
        name: 'col_description',
        args: [Types.regclass, DataType.integer],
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
            switch (name) {
                case 'server_version':
                    return '14.0';
                case 'server_version_num':
                    return '140000';
                case 'standard_conforming_strings':
                    return 'on';
                default:
                    return null;
            }
        },
    },
    {
        name: 'current_setting',
        args: [DataType.text, DataType.bool],
        returns: Types.text(),
        allowNullArguments: true,
        implementation: (name: string, _missingOk: boolean) => {
            switch (name) {
                case 'server_version':
                    return '14.0';
                case 'server_version_num':
                    return '140000';
                case 'standard_conforming_strings':
                    return 'on';
                default:
                    return null;
            }
        },
    },
]
