import { _ITable, _ISelection, IValue, _IIndex, _IDb, IndexKey, setId, _ISchema, _Transaction, Row } from '../../interfaces-private';
import { Schema } from '../../interfaces';
import { Types } from '../../datatypes';
import { ReadOnlyTable } from '../readonly-table';

const IS_PG_VIEW = Symbol('_is_pg_view');

export class PgViewsTable extends ReadOnlyTable implements _ITable {

    _schema: Schema = {
        name: 'pg_views',
        fields: [
            { name: 'schemaname', type: Types.text() }
            , { name: 'viewname', type: Types.text() }
            , { name: 'viewowner', type: Types.text() }
            , { name: 'definition', type: Types.text() }
        ]
    };

    entropy(): number {
        return 0;
    }

    *enumerate() {
        // Currently returns an empty set.
        // A full implementation would iterate db.listSchemas() and list views,
        // but the schema architecture doesn't expose view listing easily.
        // This stub allows queries against pg_views to succeed without error.
    }

    hasItem(value: any): boolean {
        return !!value?.[IS_PG_VIEW];
    }
}
