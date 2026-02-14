import { _ISelection, QueryError, AggregationComputer, IValue, _IType, _Transaction, AggregationGroupComputer } from '../../interfaces-private';
import { ExprCall } from 'pgsql-ast-parser';
import { withSelection } from '../../parser/context';
import { buildValue } from '../../parser/expression-builder';
import { nullIsh } from '../../utils';
import { Types } from '../../datatypes';


class BitAgg implements AggregationComputer<number> {

    constructor(private exp: IValue, private isOr: boolean) {
    }

    get type() {
        return Types.integer;
    }

    createGroup(t: _Transaction): AggregationGroupComputer<number> {
        let result: number | null = null;
        return {
            feedItem: (item) => {
                const value = this.exp.get(item, t);
                if (nullIsh(value)) {
                    return;
                }
                const num = Number(value);
                if (result === null) {
                    result = num;
                } else {
                    result = this.isOr ? (result | num) : (result & num);
                }
            },
            finish: () => result,
        }
    }
}


export function buildBitAgg(this: void, base: _ISelection, call: ExprCall, fn: 'bit_and' | 'bit_or') {
    return withSelection(base, () => {
        const args = call.args;
        if (args.length !== 1) {
            throw new QueryError(fn + ' expects one argument, given ' + args.length);
        }
        const what = buildValue(args[0]);
        return new BitAgg(what, fn === 'bit_or');
    });
}
