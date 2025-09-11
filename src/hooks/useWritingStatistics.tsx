import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { format, subDays, startOfWeek, startOfMonth } from 'date-fns';

export interface DailyStats {
  date: string;
  characters: number;
  target: number;
  completed: boolean;
}

export interface PeriodStats {
  totalCharacters: number;
  averageCharacters: number;
  maxCharacters: number;
  completedDays: number;
  totalDays: number;
}

export interface WritingGoals {
  dailyTarget: number;
  weeklyTarget: number;
  monthlyTarget: number;
}

export function useWritingStatistics() {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [todayStats, setTodayStats] = useState<DailyStats>({
    date: format(new Date(), 'yyyy-MM-dd'),
    characters: 0,
    target: 0,
    completed: false
  });
  const [periodStats, setPeriodStats] = useState<PeriodStats>({
    totalCharacters: 0,
    averageCharacters: 0,
    maxCharacters: 0,
    completedDays: 0,
    totalDays: 0
  });
  const [dailyData, setDailyData] = useState<DailyStats[]>([]);
  const [goals, setGoals] = useState<WritingGoals>({
    dailyTarget: 3000,
    weeklyTarget: 21000,
    monthlyTarget: 90000
  });
  const [currentPeriod, setCurrentPeriod] = useState<7 | 15 | 30>(7);

  // 创建写作统计记录
  const createDailyRecord = useCallback(async (date: string, characters: number) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('daily_writing_stats' as any)
        .upsert({
          user_id: user.id,
          date,
          characters,
          target: goals.dailyTarget,
          completed: characters >= goals.dailyTarget,
          updated_at: new Date().toISOString()
        });

      if (error) throw error;
    } catch (error) {
      console.error('创建每日统计记录失败:', error);
    }
  }, [user, goals.dailyTarget]);

  // 获取时间段统计数据
  const loadPeriodStats = useCallback(async (days: number) => {
    if (!user) return;

    setIsLoading(true);
    try {
      const startDate = format(subDays(new Date(), days - 1), 'yyyy-MM-dd');
      const endDate = format(new Date(), 'yyyy-MM-dd');

      const { data, error } = await supabase
        .from('daily_writing_stats' as any)
        .select('*')
        .eq('user_id', user.id)
        .gte('date', startDate)
        .lte('date', endDate)
        .order('date', { ascending: true });

      if (error && error.code !== 'PGRST116') throw error;

      const dailyStats: DailyStats[] = [];
      let totalCharacters = 0;
      let maxCharacters = 0;
      let completedDays = 0;

      // 填充所有日期，包括没有数据的日期
      for (let i = days - 1; i >= 0; i--) {
        const date = format(subDays(new Date(), i), 'yyyy-MM-dd');
        const existingRecord = data?.find((record: any) => record.date === date);
        
        const dayStats: DailyStats = {
          date,
          characters: (existingRecord as any)?.characters || 0,
          target: (existingRecord as any)?.target || goals.dailyTarget,
          completed: (existingRecord as any)?.completed || false
        };

        dailyStats.push(dayStats);
        totalCharacters += dayStats.characters;
        maxCharacters = Math.max(maxCharacters, dayStats.characters);
        if (dayStats.completed) completedDays++;
      }

      setDailyData(dailyStats);
      setPeriodStats({
        totalCharacters,
        averageCharacters: Math.round(totalCharacters / days),
        maxCharacters,
        completedDays,
        totalDays: days
      });

      // 设置今日统计
      const today = dailyStats[dailyStats.length - 1];
      if (today) {
        setTodayStats(today);
      }

    } catch (error) {
      console.error('加载统计数据失败:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user, goals.dailyTarget]);

  // 更新今日字数
  const updateTodayCharacters = useCallback(async (characters: number) => {
    if (!user) return;

    const today = format(new Date(), 'yyyy-MM-dd');
    const completed = characters >= goals.dailyTarget;

    setTodayStats(prev => ({
      ...prev,
      characters,
      completed
    }));

    await createDailyRecord(today, characters);
    
    // 重新加载当前时间段的数据
    await loadPeriodStats(currentPeriod);
  }, [user, goals.dailyTarget, createDailyRecord, loadPeriodStats, currentPeriod]);

  // 设置目标
  const updateGoals = useCallback(async (newGoals: Partial<WritingGoals>) => {
    if (!user) return;

    const updatedGoals = { ...goals, ...newGoals };
    setGoals(updatedGoals);

    try {
      const { error } = await supabase
        .from('writing_goals' as any)
        .upsert({
          user_id: user.id,
          daily_target: updatedGoals.dailyTarget,
          weekly_target: updatedGoals.weeklyTarget,
          monthly_target: updatedGoals.monthlyTarget,
          updated_at: new Date().toISOString()
        });

      if (error) throw error;
      toast.success('目标设置已保存');
    } catch (error) {
      console.error('保存目标设置失败:', error);
      toast.error('保存目标设置失败');
    }
  }, [user, goals]);

  // 加载用户目标设置
  const loadGoals = useCallback(async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('writing_goals' as any)
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error && error.code !== 'PGRST116') throw error;

      if (data) {
        setGoals({
          dailyTarget: (data as any).daily_target || 3000,
          weeklyTarget: (data as any).weekly_target || 21000,
          monthlyTarget: (data as any).monthly_target || 90000
        });
      }
    } catch (error) {
      console.error('加载目标设置失败:', error);
    }
  }, [user]);

  // 获取本周和本月统计
  const getWeeklyStats = useCallback((): PeriodStats => {
    const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
    const weekData = dailyData.filter(item => {
      const itemDate = new Date(item.date);
      return itemDate >= weekStart;
    });

    const totalCharacters = weekData.reduce((sum, item) => sum + item.characters, 0);
    return {
      totalCharacters,
      averageCharacters: Math.round(totalCharacters / 7),
      maxCharacters: Math.max(...weekData.map(item => item.characters)),
      completedDays: weekData.filter(item => item.completed).length,
      totalDays: 7
    };
  }, [dailyData]);

  const getMonthlyStats = useCallback((): PeriodStats => {
    const monthStart = startOfMonth(new Date());
    const monthData = dailyData.filter(item => {
      const itemDate = new Date(item.date);
      return itemDate >= monthStart;
    });

    const totalCharacters = monthData.reduce((sum, item) => sum + item.characters, 0);
    const daysInMonth = new Date().getDate();
    
    return {
      totalCharacters,
      averageCharacters: Math.round(totalCharacters / daysInMonth),
      maxCharacters: Math.max(...monthData.map(item => item.characters)),
      completedDays: monthData.filter(item => item.completed).length,
      totalDays: daysInMonth
    };
  }, [dailyData]);

  // 切换时间段
  const setPeriod = useCallback((period: 7 | 15 | 30) => {
    setCurrentPeriod(period);
    loadPeriodStats(period);
  }, [loadPeriodStats]);

  // 初始化
  useEffect(() => {
    if (user) {
      loadGoals();
      loadPeriodStats(currentPeriod);
    }
  }, [user, loadGoals, loadPeriodStats, currentPeriod]);

  return {
    isLoading,
    todayStats,
    periodStats,
    dailyData,
    goals,
    currentPeriod,
    weeklyStats: getWeeklyStats(),
    monthlyStats: getMonthlyStats(),
    updateTodayCharacters,
    updateGoals,
    setPeriod,
    loadPeriodStats: () => loadPeriodStats(currentPeriod)
  };
}