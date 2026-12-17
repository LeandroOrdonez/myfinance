import React from 'react';
import { Area, Line, ComposedChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid, Legend, ReferenceLine } from 'recharts';
import { usePrivacyMode } from '../../../../contexts/PrivacyContext';
import { formatAxisAmount } from './formatAxisAmount';
import { formatPrivateAmount } from '../../../../utils/formatPrivateAmount';
import { ActualNetWorthPoint, buildActualHistory } from './actualNetWorthHistory';

interface NetWorthChartProps {
  showReal: boolean;
  data: {
    dates: string[];
    projected_net_worth: number[];
    real_projected_net_worth?: number[];
    inflation_rate?: number | null;
    historical_dates?: string[];
    actual_net_worth?: (number | null)[];
    real_actual_net_worth?: (number | null)[];
  };
}

interface NetWorthPoint extends ActualNetWorthPoint {
  projected?: number;
}

const NetWorthChart: React.FC<NetWorthChartProps> = ({ data, showReal }) => {
  const { privacyMode } = usePrivacyMode();
  const hasRealData = data?.real_projected_net_worth && data.real_projected_net_worth.length > 0;

  if (!data || !data.dates || data.dates.length === 0) {
    return (
      <div className="w-full h-[240px] sm:h-[285px] flex items-center justify-center border rounded-lg shadow-sm p-4">
        <p className="text-gray-500">No projection data available</p>
      </div>
    );
  }

  const projectedSeries = showReal && hasRealData ? data.real_projected_net_worth! : data.projected_net_worth;
  // Actual history followed by the projection; the projected line starts at the last actual value so both connect
  const historyPoints: NetWorthPoint[] = buildActualHistory(
    data.historical_dates,
    showReal ? data.real_actual_net_worth : data.actual_net_worth
  ).map((point, i, points) =>
    i === points.length - 1 && point.actual !== undefined ? { ...point, projected: point.actual } : point
  );
  const lastActual = historyPoints[historyPoints.length - 1];
  const hasActuals = historyPoints.length > 0;

  const chartData: NetWorthPoint[] = [
    ...historyPoints,
    ...data.dates.map((date, index) => ({ date, projected: projectedSeries[index] })),
  ];
  const valueLabel = showReal ? 'Real' : 'Nominal';
  const lineColor = 'var(--income)';

  // Format currency for tooltip
  const formatCurrency = (value: number) =>
    formatPrivateAmount(
      value,
      privacyMode,
      (n) => new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' }).format(n)
    );

  // Format date for display
  const formatDate = (dateStr: string) => {
    const [year, month] = dateStr.split('-');
    return `${month}/${year}`;
  };

  // Custom tooltip
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      // On the bridge point the projected value duplicates the actual one
      const entries = payload.filter(
        (entry: any) => !(entry.dataKey === 'projected' && entry.payload.actual !== undefined)
      );
      return (
        <div className="bg-white dark:bg-gray-800 border rounded p-2 shadow-md">
          <p className="font-medium">{formatDate(label)}</p>
          {entries.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }}>
              {entry.name}: {formatCurrency(entry.value)}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full min-w-0">
      <div className="h-[240px] sm:h-[285px]">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={chartData}
            margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" />
            <XAxis 
              dataKey="date" 
              tickFormatter={formatDate}
              tick={{ fontSize: 12, fill: 'var(--color-text-secondary)' }}
              tickMargin={10}
              minTickGap={30}
            />
            <YAxis 
              tickFormatter={(value) => formatPrivateAmount(value, privacyMode, formatAxisAmount)}
              tick={{ fontSize: 12, fill: 'var(--color-text-secondary)' }}
              width={58}
            />
            <Tooltip content={<CustomTooltip />} />
            {hasActuals && <Legend />}
            {hasActuals && (
              <ReferenceLine x={lastActual.date} stroke="#9ca3af" strokeDasharray="4 4" label={{ value: 'Last history month', position: 'insideTopRight', fontSize: 12, fill: 'var(--color-text-secondary)' }} />
            )}
            {hasActuals && (
              <Line isAnimationActive={false}
                type="monotone"
                dataKey="actual"
                name={`Actual Net Worth (${valueLabel})`}
                stroke={lineColor}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 6 }}
              />
            )}
            <Area isAnimationActive={false}
              fill={lineColor}
              fillOpacity={0.07}
              type="monotone"
              dataKey="projected"
              name={`${hasActuals ? 'Projected ' : ''}Net Worth (${valueLabel})`}
              stroke={lineColor}
              strokeWidth={2}
              strokeDasharray={hasActuals ? '6 4' : undefined}
              dot={false}
              activeDot={{ r: 6 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default NetWorthChart;
