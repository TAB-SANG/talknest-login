import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart3 } from 'lucide-react';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from 'recharts';
import { DailyStats, PeriodStats } from '@/hooks/useWritingStatistics';
import { format } from 'date-fns';

interface WritingTrendChartProps {
  dailyData: DailyStats[];
  periodStats: PeriodStats;
  currentPeriod: number;
}

const chartConfig = {
  characters: {
    label: "字数",
    color: "hsl(var(--primary))",
  },
};

export const WritingTrendChart: React.FC<WritingTrendChartProps> = ({
  dailyData,
  periodStats,
  currentPeriod
}) => {
  const chartData = dailyData.map(item => ({
    date: format(new Date(item.date), 'MM/dd'),
    fullDate: item.date,
    characters: item.characters,
    target: item.target,
    completed: item.completed
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5" />
          写作趋势
        </CardTitle>
        <div className="text-sm text-muted-foreground">
          {currentPeriod}日最高：{periodStats.maxCharacters}，{currentPeriod}日平均：{periodStats.averageCharacters}
        </div>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-64">
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="date" 
              tick={{ fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis 
              tick={{ fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <ChartTooltip 
              content={
                <ChartTooltipContent 
                  formatter={(value, name) => [
                    `${value.toLocaleString()}字`, 
                    name === 'characters' ? '当日字数' : name
                  ]}
                  labelFormatter={(label, payload) => {
                    if (payload && payload[0]) {
                      return `日期：${payload[0].payload.fullDate}`;
                    }
                    return label;
                  }}
                />
              } 
            />
            <Bar 
              dataKey="characters" 
              fill="var(--color-characters)"
              radius={[2, 2, 0, 0]}
            />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
};