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
        let count = 0;
        for (const schema of this.db.listSchemas()) {
            for (const _ of schema.listViews()) {
                count++;
            }
        }
        return count;
    }

    *enumerate() {
        for (const schema of this.db.listSchemas()) {
            for (const view of schema.listViews()) {
                const ret = {
                    schemaname: schema.name,
                    viewname: view.name,
                    viewowner: null,
                    definition: view.definition ?? null,
                    [IS_PG_VIEW]: true,
                };
                yield setId(ret, `/schema/pg_views/${schema.name}/${view.name}`);
            }
        }
    }

    hasItem(value: any): boolean {
        return !!value?.[IS_PG_VIEW];
    }
}
