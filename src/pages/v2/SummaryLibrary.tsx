import React from 'react';
import { V2Layout } from '@/components/v2/layout/V2Layout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BookmarkMinus, Plus, Search, Filter, Sparkles } from 'lucide-react';
import { Input } from '@/components/ui/input';

const SummaryLibrary = () => {
  return (
    <V2Layout>
      <div className="space-y-6">
        {/* 页面标题 */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-50 rounded-lg">
              <BookmarkMinus className="w-6 h-6 text-indigo-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">摘要库</h1>
              <p className="text-muted-foreground">拆书笔记和内容摘要管理</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="gap-2">
              <Sparkles className="w-4 h-4" />
              AI 拆书摘要
            </Button>
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              添加摘要
            </Button>
          </div>
        </div>

        {/* 搜索和筛选 */}
        <div className="flex gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="搜索摘要..." 
              className="pl-10"
            />
          </div>
          <Button variant="outline" className="gap-2">
            <Filter className="w-4 h-4" />
            筛选
          </Button>
        </div>

        {/* 空状态 */}
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <div className="p-4 bg-muted rounded-full mb-4">
              <BookmarkMinus className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">暂无摘要内容</h3>
            <p className="text-muted-foreground text-center mb-6">
              开始您的拆书之旅，记录精彩内容和感悟
            </p>
            <div className="flex gap-3">
              <Button className="gap-2">
                <Plus className="w-4 h-4" />
                添加摘要
              </Button>
              <Button variant="outline" className="gap-2">
                <Sparkles className="w-4 h-4" />
                AI 拆书
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </V2Layout>
  );
};

export default SummaryLibrary;