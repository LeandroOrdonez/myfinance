import { useState } from 'react';
import { format, parseISO } from 'date-fns';
import {
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
  ReferenceLine,
} from 'recharts';
import { ScenarioComparison } from '../../../../types/projections';
import { usePrivacyMode } from '../../../../contexts/PrivacyContext';
import { formatPrivateAmount } from '../../../../utils/formatPrivateAmount';
import { buildActualHistory } from './actualNetWorthHistory';
import { formatAxisAmount } from './formatAxisAmount';
import { ValueModeControl } from '../ValueModeControl';

const palette = ['var(--income)', 'var(--spending)', 'var(--savings)', '#ce6489', '#9673c8'];
export const seriesColor = (index: number) => palette[index % palette.length];
const measures = {
  net_worth_series: 'Net worth',
  savings_series: 'Monthly savings',
  investment_series: 'Monthly investments',
};
type Measure = keyof typeof measures;
const euros = new Intl.NumberFormat('en-IE', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
});
const dateLabel = (date: string) => format(parseISO(date), 'MMM yyyy');

export const ComparisonChart = ({ data, months }: { data: ScenarioComparison; months: number }) => {
  const [key, setKey] = useState<Measure>('net_worth_series');
  const [adjusted, setAdjusted] = useState(false);
  const { privacyMode } = usePrivacyMode();
  const money = (value: number | null) =>
    value == null ? 'Unavailable' : formatPrivateAmount(value, privacyMode, (n) => euros.format(n));
  const { dates, scenario_names: names } = data;
  const real = data[`real_${key}` as const];
  const available = names.every((name) => real?.[name]?.some((n) => n !== null));
  const showReal = available && adjusted;
  const series = showReal ? real : data[key];
  const last = dates.length - 1;
  const history =
    key === 'net_worth_series'
      ? buildActualHistory(
          data.historical_dates,
          showReal ? data.real_actual_net_worth : data.actual_net_worth
        )
      : [];
  const bridge = history[history.length - 1];
  const points = [
    ...history.map((p) => ({ ...p, values: p === bridge ? names.map(() => p.actual) : [] })),
    ...dates.map((date, i) => ({ date, values: names.map((name) => series[name]?.[i]) })),
  ];
  const limited = dates.length < months || names.some((name) => series[name]?.[last] == null);
  return (
    <section className="panel space-y-4">
      <div className="flex flex-wrap gap-3 justify-between items-start">
        <div className="flex-1 min-w-[180px]">
          <p className="muted text-sm">
            {measures[key]} · {dateLabel(dates[last])}
          </p>
          <div className="flex gap-x-5 gap-y-2 flex-wrap mt-1">
            {names.map((name, i) => (
              <div className="inline-flex items-center gap-2 text-sm break-all" key={name}>
                <span className="rounded-full h-2.5 w-2.5 shrink-0" style={{ background: seriesColor(i) }} />
                {name} <b className="text-base">{money(series[name]?.[last])}</b>
              </div>
            ))}
          </div>
        </div>
        <select
          aria-label="Comparison metric"
          className="field"
          value={key}
          onChange={(e) => setKey(e.target.value as Measure)}
        >
          {Object.entries(measures).map(([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
      </div>
      {limited && (
        <p role="status" className="muted text-sm">
          Some forecasts end early. Recalculate the selection to cover all {months / 12} years.
        </p>
      )}
      <div className="h-[240px] sm:h-[285px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={points} margin={{ top: 10, left: 0, right: 16, bottom: 8 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" />
            <XAxis
              dataKey="date"
              tickFormatter={dateLabel}
              minTickGap={30}
              tickMargin={10}
              tick={{ fontSize: 12, fill: 'var(--color-text-secondary)' }}
            />
            <YAxis
              tickFormatter={(value) => formatPrivateAmount(value, privacyMode, formatAxisAmount)}
              width={60}
              tick={{ fontSize: 12, fill: 'var(--color-text-secondary)' }}
            />
            <Tooltip
              content={({ active, payload, label }) =>
                active && payload?.length ? (
                  <div className="panel text-sm">
                    <strong>{dateLabel(String(label))}</strong>
                    {payload
                      .filter((item) => item.dataKey === 'actual' || item.payload.actual === undefined)
                      .map((entry) => (
                        <p key={entry.dataKey?.toString()}>
                          {entry.name} {money(Number(entry.value))}
                        </p>
                      ))}
                  </div>
                ) : null
              }
            />
            {bridge && (
              <ReferenceLine
                x={bridge.date}
                stroke="var(--color-text-secondary)"
                strokeDasharray="4 4"
                label={{
                  value: 'Last history month',
                  position: 'insideTopRight',
                  fontSize: 12,
                  fill: 'var(--color-text-secondary)',
                }}
              />
            )}
            {bridge && (
              <Line
                dataKey="actual"
                stroke="var(--color-text-secondary)"
                name="Actual"
                dot={false}
                isAnimationActive={false}
              />
            )}
            {names.map((name, i) => (
              <Line
                key={name}
                dataKey={`values[${i}]`}
                type="monotone"
                name={name}
                stroke={seriesColor(i)}
                strokeWidth={2.5}
                dot={false}
                strokeDasharray={[undefined, '7 3', '3 3', '8 3 2 3', '2 5'][i % 5]}
                isAnimationActive={false}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div className="flex flex-wrap gap-3 items-center justify-between border-t border-[var(--color-border)] pt-3">
        <ValueModeControl
          showReal={showReal}
          onChange={setAdjusted}
          firstForecastMonth={dates[0]}
          available={available}
        />
        <small>{names.length} selected</small>
      </div>
      {showReal && (
        <small>
          Annual inflation ·{' '}
          {names.map((name) => name + ' ' + (data.inflation_rates[name] * 100).toFixed(1) + '%').join(' · ')}
        </small>
      )}
    </section>
  );
};
