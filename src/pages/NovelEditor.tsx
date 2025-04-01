
import React, { useState, useEffect } from 'react';
import { useAi } from '@/contexts/AiContext';
import { useAuth } from '@/contexts/AuthContext'; // Updated import path
import { toast } from 'sonner';
import { NovelEditorHeader } from '@/components/novel/NovelEditorHeader';
import { NovelSearch } from '@/components/novel/NovelSearch';
import { NovelGrid } from '@/components/novel/NovelGrid';

const NovelEditor = () => {
  const { user } = useAuth();
  const { loadFromSupabase } = useAi();
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // 首次加载时从Supabase加载数据
  useEffect(() => {
    if (user) {
      handleLoadFromSupabase();
    }
  }, [user]);

  const handleLoadFromSupabase = async () => {
    if (!user) {
      toast.error('请先登录');
      return;
    }
    
    setIsLoading(true);
    try {
      await loadFromSupabase();
    } catch (error) {
      console.error('从云端加载失败:', error);
      toast.error('从云端加载失败');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* 头部导航 */}
      <NovelEditorHeader 
        onLoadFromCloud={handleLoadFromSupabase} 
        isLoading={isLoading} 
      />

      {/* 主要内容区域 */}
      <div className="max-w-screen-xl mx-auto p-4">
        {/* 搜索和创建按钮 */}
        <NovelSearch 
          searchQuery={searchQuery} 
          setSearchQuery={setSearchQuery} 
        />

        {/* 小说网格 */}
        <NovelGrid searchQuery={searchQuery} />
      </div>
    </div>
  );
};

export default NovelEditor;
