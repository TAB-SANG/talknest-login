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
    <Card className="h-fit">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-sm">
          <BarChart3 className="w-4 h-4" />
          写作趋势
        </CardTitle>
        <div className="text-xs text-muted-foreground">
          {currentPeriod}日最高：{periodStats.maxCharacters}，平均：{periodStats.averageCharacters}
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <ChartContainer config={chartConfig} className="h-48">
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
            <XAxis 
              dataKey="date" 
              tick={{ fontSize: 10 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis 
              tick={{ fontSize: 10 }}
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