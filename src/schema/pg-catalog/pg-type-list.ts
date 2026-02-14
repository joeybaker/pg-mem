import { _ITable, _ISelection, IValue, _IIndex, _IDb, IndexKey, setId, _ISchema, _Transaction, Row } from '../../interfaces-private';
import { Schema } from '../../interfaces';
import { Types } from '../../datatypes';
import { ReadOnlyTable } from '../readonly-table';

const IS_PG_TYPE = Symbol('_is_pg_type');

// Built-in PostgreSQL type entries with real OIDs.
// Static list — user-created types (e.g. custom enums) won't appear here.
// A future improvement could merge these with the schema's type registry.
const builtinTypes: Array<{
    oid: number;
    typname: string;
    typlen: number;
    typbyval: boolean;
    typtype: string;
    typcategory: string;
    typispreferred: boolean;
}> = [
    { oid: 16, typname: 'bool', typlen: 1, typbyval: true, typtype: 'b', typcategory: 'B', typispreferred: true },
    { oid: 17, typname: 'bytea', typlen: -1, typbyval: false, typtype: 'b', typcategory: 'U', typispreferred: false },
    { oid: 18, typname: 'char', typlen: 1, typbyval: true, typtype: 'b', typcategory: 'S', typispreferred: false },
    { oid: 19, typname: 'name', typlen: 64, typbyval: false, typtype: 'b', typcategory: 'S', typispreferred: false },
    { oid: 20, typname: 'int8', typlen: 8, typbyval: true, typtype: 'b', typcategory: 'N', typispreferred: false },
    { oid: 21, typname: 'int2', typlen: 2, typbyval: true, typtype: 'b', typcategory: 'N', typispreferred: false },
    { oid: 23, typname: 'int4', typlen: 4, typbyval: true, typtype: 'b', typcategory: 'N', typispreferred: false },
    { oid: 25, typname: 'text', typlen: -1, typbyval: false, typtype: 'b', typcategory: 'S', typispreferred: true },
    { oid: 26, typname: 'oid', typlen: 4, typbyval: true, typtype: 'b', typcategory: 'N', typispreferred: false },
    { oid: 114, typname: 'json', typlen: -1, typbyval: false, typtype: 'b', typcategory: 'U', typispreferred: false },
    { oid: 142, typname: 'xml', typlen: -1, typbyval: false, typtype: 'b', typcategory: 'U', typispreferred: false },
    { oid: 600, typname: 'point', typlen: 16, typbyval: false, typtype: 'b', typcategory: 'G', typispreferred: false },
    { oid: 601, typname: 'lseg', typlen: 32, typbyval: false, typtype: 'b', typcategory: 'G', typispreferred: false },
    { oid: 602, typname: 'path', typlen: -1, typbyval: false, typtype: 'b', typcategory: 'G', typispreferred: false },
    { oid: 603, typname: 'box', typlen: 32, typbyval: false, typtype: 'b', typcategory: 'G', typispreferred: false },
    { oid: 604, typname: 'polygon', typlen: -1, typbyval: false, typtype: 'b', typcategory: 'G', typispreferred: false },
    { oid: 628, typname: 'line', typlen: 24, typbyval: false, typtype: 'b', typcategory: 'G', typispreferred: false },
    { oid: 700, typname: 'float4', typlen: 4, typbyval: true, typtype: 'b', typcategory: 'N', typispreferred: false },
    { oid: 701, typname: 'float8', typlen: 8, typbyval: true, typtype: 'b', typcategory: 'N', typispreferred: true },
    { oid: 718, typname: 'circle', typlen: 24, typbyval: false, typtype: 'b', typcategory: 'G', typispreferred: false },
    { oid: 790, typname: 'money', typlen: 8, typbyval: true, typtype: 'b', typcategory: 'N', typispreferred: false },
    { oid: 869, typname: 'inet', typlen: -1, typbyval: false, typtype: 'b', typcategory: 'I', typispreferred: true },
    { oid: 1042, typname: 'bpchar', typlen: -1, typbyval: false, typtype: 'b', typcategory: 'S', typispreferred: false },
    { oid: 1043, typname: 'varchar', typlen: -1, typbyval: false, typtype: 'b', typcategory: 'S', typispreferred: false },
    { oid: 1082, typname: 'date', typlen: 4, typbyval: true, typtype: 'b', typcategory: 'D', typispreferred: false },
    { oid: 1083, typname: 'time', typlen: 8, typbyval: true, typtype: 'b', typcategory: 'D', typispreferred: false },
    { oid: 1114, typname: 'timestamp', typlen: 8, typbyval: true, typtype: 'b', typcategory: 'D', typispreferred: false },
    { oid: 1184, typname: 'timestamptz', typlen: 8, typbyval: true, typtype: 'b', typcategory: 'D', typispreferred: true },
    { oid: 1186, typname: 'interval', typlen: 16, typbyval: false, typtype: 'b', typcategory: 'T', typispreferred: false },
    { oid: 1266, typname: 'timetz', typlen: 12, typbyval: false, typtype: 'b', typcategory: 'D', typispreferred: false },
    { oid: 1700, typname: 'numeric', typlen: -1, typbyval: false, typtype: 'b', typcategory: 'N', typispreferred: false },
    { oid: 2205, typname: 'regclass', typlen: 4, typbyval: true, typtype: 'b', typcategory: 'N', typispreferred: false },
    { oid: 2206, typname: 'regtype', typlen: 4, typbyval: true, typtype: 'b', typcategory: 'N', typispreferred: false },
    { oid: 2249, typname: 'record', typlen: -1, typbyval: false, typtype: 'p', typcategory: 'P', typispreferred: false },
    { oid: 2950, typname: 'uuid', typlen: 16, typbyval: false, typtype: 'b', typcategory: 'U', typispreferred: false },
    { oid: 3802, typname: 'jsonb', typlen: -1, typbyval: false, typtype: 'b', typcategory: 'U', typispreferred: false },
];

export class PgTypeTable extends ReadOnlyTable implements _ITable {

    _schema: Schema = {
        name: 'pg_type',
        fields: [
            { name: 'oid', type: Types.integer } // hiddn oid column
            , { name: 'typname', type: Types.text() }
            , { name: 'typnamespace', type: Types.integer } // oid
            , { name: 'typowner', type: Types.integer } // oid
            , { name: 'typlen', type: Types.integer }
            , { name: 'typbyval', type: Types.bool }
            , { name: 'typtype', type: Types.text(1) } // char(1)
            , { name: 'typcategory', type: Types.text(1) } // char(1)
            , { name: 'typispreferred', type: Types.bool }
            , { name: 'typisdefined', type: Types.bool }
            , { name: 'typdlim', type: Types.text(1) } // char(1)
            , { name: 'typrelid', type: Types.integer } // oid
            , { name: 'typelem', type: Types.integer } // oid
            , { name: 'typarray', type: Types.integer } // oid
            , { name: 'typinput', type: Types.text() } // regproc
            , { name: 'typoutput', type: Types.text() } // regproc
            , { name: 'typreceive', type: Types.text() } // regproc
            , { name: 'typsend', type: Types.text() } // regproc
            , { name: 'typmodin', type: Types.text() } // regproc
            , { name: 'typmodout', type: Types.text() } // regproc
            , { name: 'typanalyze', type: Types.text() } // regproc
            , { name: 'typalign', type: Types.text(1) } // char(1)
            , { name: 'typstorage', type: Types.text(1) } // char(1)
            , { name: 'typnotnull', type: Types.bool }
            , { name: 'typbasetype', type: Types.integer } //oid
            , { name: 'typtypmod', type: Types.integer }
            , { name: 'typndims', type: Types.integer }
            , { name: 'typcollation', type: Types.integer } // oid
            , { name: 'typdfaultbin', type: Types.text() } // pg_nod_tree
            , { name: 'typdefault', type: Types.text() }
            , { name: 'typacl', type: Types.jsonb }
        ]
    };


    entropy(): number {
        return builtinTypes.length;
    }

    *enumerate() {
        for (const t of builtinTypes) {
            const ret = {
                oid: t.oid,
                typname: t.typname,
                typnamespace: 11, // pg_catalog namespace OID
                typowner: 10,
                typlen: t.typlen,
                typbyval: t.typbyval,
                typtype: t.typtype,
                typcategory: t.typcategory,
                typispreferred: t.typispreferred,
                typisdefined: true,
                typdlim: ',',
                typrelid: 0,
                typelem: 0,
                typarray: 0,
                typinput: t.typname + 'in',
                typoutput: t.typname + 'out',
                typreceive: t.typname + 'recv',
                typsend: t.typname + 'send',
                typmodin: '-',
                typmodout: '-',
                typanalyze: '-',
                typalign: 'i',
                typstorage: 'p',
                typnotnull: false,
                typbasetype: 0,
                typtypmod: -1,
                typndims: 0,
                typcollation: 0,
                typdfaultbin: null,
                typdefault: null,
                typacl: null,
                [IS_PG_TYPE]: true,
            };
            yield setId(ret, '/schema/pg_type/' + t.typname);
        }
    }

    hasItem(value: any): boolean {
        return !!value?.[IS_PG_TYPE];
    }

}
