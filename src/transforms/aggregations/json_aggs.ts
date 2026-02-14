import { _ISelection, QueryError, AggregationComputer, IValue, _IType, _Transaction, AggregationGroupComputer } from '../../interfaces-private';
import { ExprCall } from 'pgsql-ast-parser';
import { withSelection } from '../../parser/context';
import { buildValue } from '../../parser/expression-builder';
import { nullIsh } from '../../utils';
import { Types } from '../../datatypes';


class JsonAggExpr implements AggregationComputer<any[]> {

    constructor(private exp: IValue, readonly type: _IType) {
    }

    createGroup(t: _Transaction): AggregationGroupComputer<any[]> {
        let full: any[][] = [];
        return {
            feedItem: (item) => {
                const value = this.exp.get(item, t);
                if (!nullIsh(value)) {
                    full.push(value);
                }
            },
            finish: () => full.length === 0 ? null : full,
        }
    }
}


export function buildJsonAgg(this: void, base: _ISelection, call: ExprCall, fn: 'json_agg' | 'jsonb_agg') {
    return withSelection(base, () => {
        const args = call.args;
        if (args.length !== 1) {
            throw new QueryError(fn + ' expects one argument, given ' + args.length);
        }
        const type = fn === 'json_agg' ? Types.json : Types.jsonb;
        const what = buildValue(args[0]);
        return new JsonAggExpr(what, type);
    });
}


class JsonObjectAggExpr implements AggregationComputer<any> {

    constructor(private keyExp: IValue, private valExp: IValue, readonly type: _IType) {
    }

    createGroup(t: _Transaction): AggregationGroupComputer<any> {
        const result: Record<string, any> = {};
        let hasValues = false;
        return {
            feedItem: (item) => {
                const key = this.keyExp.get(item, t);
                if (nullIsh(key)) {
                    return;
                }
                const value = this.valExp.get(item, t);
                result[String(key)] = value;
                hasValues = true;
            },
            finish: () => hasValues ? result : null,
        }
    }
}


export function buildJsonObjectAgg(this: void, base: _ISelection, call: ExprCall, fn: 'json_object_agg' | 'jsonb_object_agg') {
    return withSelection(base, () => {
        const args = call.args;
        if (args.length !== 2) {
            throw new QueryError(fn + ' expects two arguments, given ' + args.length);
        }
        const type = fn === 'json_object_agg' ? Types.json : Types.jsonb;
        const key = buildValue(args[0]);
        const val = buildValue(args[1]);
        return new JsonObjectAggExpr(key, val, type);
    });
}
