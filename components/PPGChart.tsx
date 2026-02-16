
import React from 'react';
import { ResponsiveContainer, LineChart, Line, YAxis, XAxis } from 'recharts';

interface PPGChartProps {
  data: { time: number; value: number }[];
  color?: string;
}

const PPGChart: React.FC<PPGChartProps> = ({ data, color = "#4f46e5" }) => {
  const min = Math.min(...data.map(d => d.value));
  const max = Math.max(...data.map(d => d.value));
  const normalizedData = data.map(d => ({
    ...d,
    normalizedValue: max === min ? 0.5 : (d.value - min) / (max - min)
  }));

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={normalizedData}>
        <YAxis hide domain={[0, 1]} />
        <XAxis hide dataKey="time" />
        <Line 
          type="basis" 
          dataKey="normalizedValue" 
          stroke={color}
          strokeWidth={2} 
          dot={false} 
          isAnimationActive={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );
};

export default PPGChart;
