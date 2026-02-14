import { AggregationComputer, AggregationGroupComputer, IValue, _ISelection, _IType, _Transaction, QueryError } from '../../interfaces-private';
import { ExprCall } from 'pgsql-ast-parser';
import { buildValue } from '../../parser/expression-builder';
import { Types } from '../../datatypes';
import { withSelection } from '../../parser/context';
import { nullIsh } from '../../utils';


class StringAggExpr implements AggregationComputer<string> {

    constructor(private exp: IValue, private delimiter: IValue) {
    }

    get type(): _IType {
        return Types.text();
    }

    createGroup(t: _Transaction): AggregationGroupComputer<string> {
        const values: string[] = [];
        return {
            feedItem: (item) => {
                const value = this.exp.get(item, t);
                if (!nullIsh(value)) {
                    values.push(String(value));
                }
            },
            finish: () => values.length === 0 ? null : values.join(this.delimiter.get({}, t) ?? ','),
        };
    }
}


export function buildStringAgg(this: void, base: _ISelection, call: ExprCall) {
    return withSelection(base, () => {
        const args = call.args;
        if (args.length !== 2) {
            throw new QueryError('STRING_AGG expects two arguments, given ' + args.length);
        }

        const what = buildValue(args[0]).cast(Types.text());
        const delimiter = buildValue(args[1]).cast(Types.text());
        return new StringAggExpr(what, delimiter);
    });
}
