import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { DailyStats } from '@/hooks/useWritingStatistics';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths } from 'date-fns';

interface WritingCalendarProps {
  dailyData: DailyStats[];
}

export const WritingCalendar: React.FC<WritingCalendarProps> = ({ dailyData }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const monthDays = eachDayOfInterval({ start: monthStart, end: monthEnd });
  
  // 获取指定日期的统计数据
  const getStatsForDate = (date: Date): DailyStats | undefined => {
    const dateString = format(date, 'yyyy-MM-dd');
    return dailyData.find(stats => stats.date === dateString);
  };

  const goToPreviousMonth = () => {
    setCurrentDate(subMonths(currentDate, 1));
  };

  const goToNextMonth = () => {
    setCurrentDate(addMonths(currentDate, 1));
  };

  const today = new Date();
  const isCurrentMonth = isSameMonth(currentDate, today);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="w-5 h-5" />
          码字日历
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* 月份导航 */}
        <div className="flex items-center justify-between mb-4">
          <Button variant="ghost" size="sm" onClick={goToPreviousMonth}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <h3 className="text-lg font-semibold">
            {format(currentDate, 'yyyy年M月')}
          </h3>
          <Button variant="ghost" size="sm" onClick={goToNextMonth}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        {/* 星期头 */}
        <div className="grid grid-cols-7 gap-1 mb-2">
          {['一', '二', '三', '四', '五', '六', '日'].map((day) => (
            <div key={day} className="p-2 text-center text-sm font-medium text-muted-foreground">
              {day}
            </div>
          ))}
        </div>
        
        {/* 日期网格 */}
        <div className="grid grid-cols-7 gap-1">
          {/* 填充月初空白 */}
          {Array.from({ length: (monthStart.getDay() + 6) % 7 }, (_, i) => (
            <div key={`empty-${i}`} className="p-2"></div>
          ))}
          
          {/* 月份日期 */}
          {monthDays.map((date) => {
            const stats = getStatsForDate(date);
            const isToday = isSameDay(date, today);
            const dayNumber = date.getDate();
            
            return (
              <div 
                key={date.toISOString()}
                className={`
                  relative p-2 text-center text-sm rounded cursor-pointer
                  transition-colors duration-200
                  ${isToday 
                    ? 'bg-primary text-primary-foreground font-bold' 
                    : 'hover:bg-muted'
                  }
                  ${!isSameMonth(date, currentDate) ? 'text-muted-foreground' : ''}
                `}
              >
                <span>{dayNumber}</span>
                {stats && (
                  <div className={`
                    absolute bottom-0.5 left-1/2 transform -translate-x-1/2 
                    w-1.5 h-1.5 rounded-full
                    ${stats.completed 
                      ? 'bg-primary' 
                      : stats.characters > 0 
                        ? 'bg-amber-500' 
                        : 'bg-muted-foreground'
                    }
                  `} />
                )}
              </div>
            );
          })}
        </div>
        
        {/* 图例 */}
        <div className="mt-4 flex items-center justify-center gap-6 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-primary"></div>
            <span>完成计划</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-amber-500"></div>
            <span>部分完成</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-muted-foreground"></div>
            <span>未开始</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};