import React from 'react';
import { V2Layout } from '@/components/v2/layout/V2Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar, BarChart3, TrendingUp, Clock } from 'lucide-react';

const Statistics = () => {
  return (
    <V2Layout>
      <div className="space-y-6">
        {/* 页面标题 */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">码字统计</h1>
            <p className="text-muted-foreground">
              数据是坚持下去的最好动力，关于码字工作量统计
            </p>
          </div>
        </div>

        {/* 今日统计 */}
        <div className="text-center mb-8">
          <p className="text-sm text-muted-foreground mb-2">今日数据</p>
          <p className="text-6xl font-bold mb-4">09/08</p>
          <div className="text-6xl font-bold text-primary mb-4">0</div>
          <p className="text-muted-foreground">今天还没有开始创作，距离目标还需 0 个字符的创作！</p>
          <Button className="mt-4">快速写作</Button>
        </div>

        {/* 时间选择器 */}
        <div className="flex items-center gap-4 mb-6">
          <Button size="sm" variant="outline">7天</Button>
          <Button size="sm" variant="outline">15天</Button>
          <Button size="sm" variant="outline">30天</Button>
        </div>

        {/* 统计图表区域 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 主要图表 */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5" />
                  写作趋势
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-center justify-center border border-dashed border-border rounded-lg">
                  <p className="text-muted-foreground">图表区域 - 显示每日写作字数趋势</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* 右侧统计卡片 */}
          <div className="space-y-6">
            {/* 今日目标 */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">明日目标设定</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center">
                  <div className="text-3xl font-bold mb-2">3</div>
                  <p className="text-sm text-muted-foreground">千字，比上月 +3</p>
                </div>
              </CardContent>
            </Card>

            {/* 数字统计 */}
            <Card>
              <CardContent className="pt-6">
                <div className="space-y-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold">4,600</div>
                    <p className="text-sm text-muted-foreground">字数 / 天</p>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">4,600</div>
                    <p className="text-sm text-muted-foreground">今日</p>
                  </div>
                  <div className="text-center">
                    <div className="text-sm text-muted-foreground">本月</div>
                  </div>
                  <div className="text-center">
                    <div className="text-sm text-muted-foreground">总计</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 收藏内容 */}
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <Button size="sm" variant="outline" className="w-full">
                    收藏内容
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* 日历视图 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              写作日历
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center mb-4">
              <div className="inline-flex items-center gap-4">
                <Button variant="ghost" size="sm">2025年9月</Button>
                <div className="text-sm text-muted-foreground">今日目标： 关于第一章</div>
              </div>
            </div>
            
            {/* 日历网格 */}
            <div className="grid grid-cols-7 gap-2 text-center text-sm">
              {/* 星期头 */}
              {['一', '二', '三', '四', '五', '六', '日'].map((day) => (
                <div key={day} className="p-2 font-medium text-muted-foreground">
                  {day}
                </div>
              ))}
              
              {/* 日期 */}
              {Array.from({ length: 35 }, (_, i) => {
                const date = i + 1;
                const isToday = date === 9;
                return (
                  <div 
                    key={i} 
                    className={`p-2 rounded ${
                      isToday 
                        ? 'bg-primary text-primary-foreground' 
                        : 'hover:bg-muted'
                    }`}
                  >
                    {date <= 30 ? date : ''}
                  </div>
                );
              })}
            </div>
            
            <div className="mt-4 text-xs text-muted-foreground text-center">
              字数标识例 字数标识对应
            </div>
          </CardContent>
        </Card>
      </div>
    </V2Layout>
  );
};

export default Statistics;