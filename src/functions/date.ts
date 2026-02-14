import { FunctionDefinition } from '../interfaces';
import moment from 'moment';
import { DataType, QueryError } from '../interfaces-private';
import { nullIsh } from '../utils';


const fieldMapping: Record<string, moment.unitOfTime.StartOf> = {
    'microseconds': 'millisecond',
    'milliseconds': 'millisecond',
    'second': 'second',
    'minute': 'minute',
    'hour': 'hour',
    'day': 'day',
    'week': 'week',
    'month': 'month',
    'quarter': 'quarter',
    'year': 'year',
    'decade': 'year',
    'century': 'year',
    'millennium': 'year',
};

const partMapping: Record<string, (m: moment.Moment) => number> = {
    'microseconds': m => m.seconds() * 1000000 + m.milliseconds() * 1000,
    'milliseconds': m => m.seconds() * 1000 + m.milliseconds(),
    'second': m => m.seconds(),
    'minute': m => m.minutes(),
    'hour': m => m.hours(),
    'day': m => m.date(),
    'dow': m => m.day(),
    'doy': m => m.dayOfYear(),
    'week': m => m.week(),
    'month': m => m.month() + 1,
    'quarter': m => m.quarter(),
    'year': m => m.year(),
    'decade': m => Math.floor(m.year() / 10),
    'century': m => Math.ceil(m.year() / 100),
    'millennium': m => Math.ceil(m.year() / 1000),
    'epoch': m => m.unix(),
    'isodow': m => m.day() || 7,
    'isoyear': m => m.dayOfYear() <= 1 ? m.year() - 1 : m.year(),
};


export const dateFunctions: FunctionDefinition[] = [
    {
        name: 'to_date',
        args: [DataType.text, DataType.text],
        returns: DataType.date,
        implementation: (data, format) => {
            if (nullIsh(data) || nullIsh(format)) {
                return null; // if one argument is null => null
            }
            const ret = moment.utc(data, format);
            if (!ret.isValid()) {
                throw new QueryError(`The text '${data}' does not match the date format ${format}`);
            }
            return ret.toDate();
        }
    },
    {
        name: 'now',
        returns: DataType.timestamptz,
        impure: true,
        implementation: () => new Date(),
    },

    // === date_trunc ===
    {
        name: 'date_trunc',
        args: [DataType.text, DataType.timestamp],
        returns: DataType.timestamp,
        implementation: (field: string, ts: Date) => {
            const unit = fieldMapping[field.toLowerCase()];
            if (!unit) {
                throw new QueryError(`timestamp units "${field}" not recognized`);
            }
            const m = moment.utc(ts).startOf(unit);
            // special handling for decade, century, millennium
            switch (field.toLowerCase()) {
                case 'decade':
                    m.year(Math.floor(m.year() / 10) * 10);
                    break;
                case 'century':
                    m.year((Math.ceil(m.year() / 100) - 1) * 100 + 1);
                    break;
                case 'millennium':
                    m.year((Math.ceil(m.year() / 1000) - 1) * 1000 + 1);
                    break;
            }
            return m.toDate();
        },
    },
    {
        name: 'date_trunc',
        args: [DataType.text, DataType.timestamptz],
        returns: DataType.timestamptz,
        implementation: (field: string, ts: Date) => {
            const unit = fieldMapping[field.toLowerCase()];
            if (!unit) {
                throw new QueryError(`timestamp units "${field}" not recognized`);
            }
            const m = moment.utc(ts).startOf(unit);
            switch (field.toLowerCase()) {
                case 'decade':
                    m.year(Math.floor(m.year() / 10) * 10);
                    break;
                case 'century':
                    m.year((Math.ceil(m.year() / 100) - 1) * 100 + 1);
                    break;
                case 'millennium':
                    m.year((Math.ceil(m.year() / 1000) - 1) * 1000 + 1);
                    break;
            }
            return m.toDate();
        },
    },
    {
        name: 'date_trunc',
        args: [DataType.text, DataType.date],
        returns: DataType.date,
        implementation: (field: string, ts: Date) => {
            const unit = fieldMapping[field.toLowerCase()];
            if (!unit) {
                throw new QueryError(`timestamp units "${field}" not recognized`);
            }
            return moment.utc(ts).startOf(unit).toDate();
        },
    },

    // === date_part (function form of EXTRACT) ===
    {
        name: 'date_part',
        args: [DataType.text, DataType.timestamp],
        returns: DataType.float,
        implementation: (field: string, ts: Date) => {
            const fn = partMapping[field.toLowerCase()];
            if (!fn) {
                throw new QueryError(`timestamp units "${field}" not recognized`);
            }
            return fn(moment.utc(ts));
        },
    },
    {
        name: 'date_part',
        args: [DataType.text, DataType.timestamptz],
        returns: DataType.float,
        implementation: (field: string, ts: Date) => {
            const fn = partMapping[field.toLowerCase()];
            if (!fn) {
                throw new QueryError(`timestamp units "${field}" not recognized`);
            }
            return fn(moment.utc(ts));
        },
    },
    {
        name: 'date_part',
        args: [DataType.text, DataType.date],
        returns: DataType.float,
        implementation: (field: string, ts: Date) => {
            const fn = partMapping[field.toLowerCase()];
            if (!fn) {
                throw new QueryError(`timestamp units "${field}" not recognized`);
            }
            return fn(moment.utc(ts));
        },
    },

    // === make_date / make_timestamp ===
    {
        name: 'make_date',
        args: [DataType.integer, DataType.integer, DataType.integer],
        returns: DataType.date,
        implementation: (y: number, m: number, d: number) => {
            const date = moment.utc({ year: y, month: m - 1, day: d });
            if (!date.isValid()) {
                throw new QueryError(`date field value out of range`);
            }
            return date.toDate();
        },
    },
    {
        name: 'make_timestamp',
        args: [DataType.integer, DataType.integer, DataType.integer, DataType.integer, DataType.integer, DataType.float],
        returns: DataType.timestamp,
        implementation: (y: number, mo: number, d: number, h: number, mi: number, s: number) => {
            const sec = Math.floor(s);
            const ms = Math.round((s - sec) * 1000);
            const date = moment.utc({ year: y, month: mo - 1, day: d, hour: h, minute: mi, second: sec, millisecond: ms });
            if (!date.isValid()) {
                throw new QueryError(`timestamp field value out of range`);
            }
            return date.toDate();
        },
    },

    // === to_timestamp ===
    {
        name: 'to_timestamp',
        args: [DataType.float],
        returns: DataType.timestamptz,
        implementation: (epoch: number) => new Date(epoch * 1000),
    },
    {
        name: 'to_timestamp',
        args: [DataType.text, DataType.text],
        returns: DataType.timestamptz,
        implementation: (text: string, format: string) => {
            const ret = moment.utc(text, format);
            if (!ret.isValid()) {
                throw new QueryError(`The text '${text}' does not match the timestamp format ${format}`);
            }
            return ret.toDate();
        },
    },

    // === clock_timestamp (wall clock, truly impure) ===
    {
        name: 'clock_timestamp',
        returns: DataType.timestamptz,
        impure: true,
        implementation: () => new Date(),
    },

    // === isfinite ===
    {
        name: 'isfinite',
        args: [DataType.timestamp],
        returns: DataType.bool,
        implementation: (ts: Date) => isFinite(ts.getTime()),
    },
    {
        name: 'isfinite',
        args: [DataType.timestamptz],
        returns: DataType.bool,
        implementation: (ts: Date) => isFinite(ts.getTime()),
    },
    {
        name: 'isfinite',
        args: [DataType.date],
        returns: DataType.bool,
        implementation: (ts: Date) => isFinite(ts.getTime()),
    },

    // === age ===
    {
        name: 'age',
        args: [DataType.timestamp, DataType.timestamp],
        returns: DataType.interval,
        implementation: (ts1: Date, ts2: Date) => {
            const m1 = moment.utc(ts1);
            const m2 = moment.utc(ts2);
            const years = m1.diff(m2, 'years');
            m2.add(years, 'years');
            const months = m1.diff(m2, 'months');
            m2.add(months, 'months');
            const days = m1.diff(m2, 'days');
            return { years, months, days };
        },
    },
    {
        name: 'age',
        args: [DataType.timestamp],
        returns: DataType.interval,
        impure: true,
        implementation: (ts: Date) => {
            const m1 = moment.utc();
            const m2 = moment.utc(ts);
            m1.startOf('day');
            const years = m1.diff(m2, 'years');
            m2.add(years, 'years');
            const months = m1.diff(m2, 'months');
            m2.add(months, 'months');
            const days = m1.diff(m2, 'days');
            return { years, months, days };
        },
    },
];
