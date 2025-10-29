import React from 'react';
import { V2Layout } from '@/components/v2/layout/V2Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MessageSquare, Calendar, Bell } from 'lucide-react';

const Announcements = () => {
  return (
    <V2Layout>
      <div className="space-y-6 pb-20">
        {/* 页面标题 */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl text-white shadow-lg">
              <Bell className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-title-1 text-foreground">公告栏</h1>
              <p className="text-body text-muted-foreground mt-1">
                查看最新的系统公告和更新信息
              </p>
            </div>
          </div>
        </div>

        {/* 公告列表 */}
        <div className="space-y-4">
          {/* 公告项 1 */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="w-4 h-4" />
                  2025.07.13
                </div>
                <Button size="sm" variant="outline">
                  关于更新的公告
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="bg-muted/50 p-4 rounded-lg">
                <p className="text-sm">
                  我们进行了一系列更新：<br />
                  1.增加了色彩<br />
                  2.更换线
                </p>
              </div>
            </CardContent>
          </Card>

          {/* 公告项 2 */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="w-4 h-4" />
                  日期
                </div>
                <Button size="sm" variant="outline">
                  关于界面的公告
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="bg-muted/50 p-4 rounded-lg">
                <p className="text-sm">
                  我们进行了一系列界面：<br />
                  1.如何....<br />
                  2.关于界面体验...
                </p>
              </div>
            </CardContent>
          </Card>

          {/* 空白公告项 */}
          <Card>
            <CardContent className="p-8">
              <div className="text-center text-muted-foreground">
                <MessageSquare className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>暂无更多公告</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* 固定在页面底部的联系信息 */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-background/90 backdrop-blur border-t border-border z-40">
        <div className="max-w-7xl mx-auto">
          <div className="text-xs text-muted-foreground">
            <div className="flex flex-wrap gap-4 justify-center">
              <span>联系我们</span>
              <span>邮箱：252588412@qq.com</span>
              <span>微信：benbenTab</span>
              <span>QQ：252588412</span>
              <span>抖音：TAB666666</span>
              <span>(7个6)</span>
            </div>
          </div>
        </div>
      </div>
    </V2Layout>
  );
};

export default Announcements;