import React from 'react';
import { V2Layout } from '@/components/v2/layout/V2Layout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { List, Plus, Search, Filter, Sparkles } from 'lucide-react';
import { Input } from '@/components/ui/input';

const DetailedOutlineLibrary = () => {
  return (
    <V2Layout>
      <div className="space-y-6">
        {/* 页面标题 */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-50 rounded-lg">
              <List className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">细纲库</h1>
              <p className="text-muted-foreground">详细的章节规划和内容安排</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="gap-2">
              <Sparkles className="w-4 h-4" />
              AI 生成细纲
            </Button>
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              新建细纲
            </Button>
          </div>
        </div>

        {/* 搜索和筛选 */}
        <div className="flex gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="搜索细纲..." 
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
              <List className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">暂无细纲内容</h3>
            <p className="text-muted-foreground text-center mb-6">
              创建详细的章节规划，让您的故事更加完整
            </p>
            <div className="flex gap-3">
              <Button className="gap-2">
                <Plus className="w-4 h-4" />
                新建细纲
              </Button>
              <Button variant="outline" className="gap-2">
                <Sparkles className="w-4 h-4" />
                AI 生成
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </V2Layout>
  );
};

export default DetailedOutlineLibrary;