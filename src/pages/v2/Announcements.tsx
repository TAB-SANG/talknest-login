import React from 'react';
import { V2Layout } from '@/components/v2/layout/V2Layout';
import { Bell } from 'lucide-react';
import { useAdminCheck } from '@/hooks/useAdminCheck';
import { AnnouncementManager } from '@/components/v2/announcements/AnnouncementManager';
import { AnnouncementList } from '@/components/v2/announcements/AnnouncementList';

const Announcements = () => {
  const { isAdmin } = useAdminCheck();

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
                {isAdmin ? '管理系统公告和更新信息' : '查看最新的系统公告和更新信息'}
              </p>
            </div>
          </div>
        </div>

        {/* 根据权限显示不同内容 */}
        {isAdmin ? <AnnouncementManager /> : <AnnouncementList />}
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