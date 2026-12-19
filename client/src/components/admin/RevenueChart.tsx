import React from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, CartesianGrid } from 'recharts';

export interface RevenueDataPoint {
  name: string; // month name
  sales: number;
  revenue: number;
}

interface RevenueChartProps {
  data: RevenueDataPoint[];
}

/**
 * Recharts line chart displaying monthly sales and revenue.
 * Tailwind classes are used for container styling to match the app's design system.
 */
const RevenueChart: React.FC<RevenueChartProps> = ({ data }) => {
  return (
    <div className="bg-white dark:bg-[#111111] border border-gray-200 dark:border-gray-800 rounded-2xl p-6 min-h-[300px]">
      <h3 className="text-lg font-bold mb-4 text-gray-900 dark:text-white">Monthly Sales & Revenue</h3>
      <ResponsiveContainer width="100%" height={250}>
        <LineChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
          <XAxis dataKey="name" stroke={"#9CA3AF"} />
          <YAxis
            yAxisId="left"
            orientation="left"
            stroke={"#6366F1"}
            tickFormatter={(value) => `${value}`}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            stroke={"#F59E0B"}
            tickFormatter={(value) => `₹${value >= 1000 ? (value / 1000).toFixed(0) + 'k' : value}`}
          />
          <Tooltip
            formatter={(value: any, name: any) => [
              name === 'Revenue' ? `₹${Number(value).toLocaleString('en-IN')}` : value,
              name
            ]}
          />
          <Legend verticalAlign="top" height={36} />
          <Line yAxisId="left" type="monotone" dataKey="sales" stroke="#6366F1" name="Sales" strokeWidth={2} dot={{ r: 3 }} />
          <Line yAxisId="right" type="monotone" dataKey="revenue" stroke="#F59E0B" name="Revenue" strokeWidth={2} dot={{ r: 3 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default RevenueChart;