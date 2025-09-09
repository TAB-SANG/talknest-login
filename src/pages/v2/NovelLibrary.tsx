import React, { useState } from 'react';
import { V2Layout } from '@/components/v2/layout/V2Layout';
import { Button } from '@/components/ui/button';
import { Plus, Upload, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useNovel } from '@/contexts/NovelContext';
import CreateNovelDialog from '@/components/novel/CreateNovelDialog';
import NovelCard from '@/components/novel/NovelCard';
import { useNavigate } from 'react-router-dom';
import { Novel } from '@/types/novel';

const NovelLibrary = () => {
  const {
    novels,
    createNovel,
    importNovels,
    setNovels
  } = useNovel();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateDialog, setShowCreateDialog] = useState(false);

  const handleCreateNovel = async (title: string, description: string) => {
    await createNovel(title, description);
    setShowCreateDialog(false);
  };

  const handleImportNovels = async () => {
    await importNovels();
  };

  const handleNovelUpdate = (updatedNovel: Novel) => {
    const updatedNovels = novels.map(novel => 
      novel.id === updatedNovel.id ? updatedNovel : novel
    );
    setNovels(updatedNovels);
  };

  return (
    <V2Layout>
      <div className="space-y-6">
        {/* 顶部操作栏 */}
        <div className="flex items-center justify-between">
          {/* 左侧搜索框 */}
          <div className="flex-1 max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="搜索种子"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          
          {/* 右侧按钮 */}
          <div className="flex gap-2">
            <Button onClick={() => setShowCreateDialog(true)} className="gap-2">
              <Plus className="w-4 h-4" />
              新建作品
            </Button>
            <Button variant="outline" onClick={handleImportNovels} className="gap-2">
              <Upload className="w-4 h-4" />
              本地导入作品
            </Button>
          </div>
        </div>

        {/* 主要内容区域 */}
        <div className="min-h-[500px]">
          {novels.length === 0 ? (
            <div className="flex items-center justify-center h-[400px] text-muted-foreground">
              <div className="text-center">
                <p className="text-lg mb-2">暂无作品</p>
                <p className="text-sm">点击"新建作品"开始创作您的第一部小说</p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {novels
                .filter(novel => novel.title.toLowerCase().includes(searchQuery.toLowerCase()))
                .map((novel) => (
                  <NovelCard
                    key={novel.id}
                    novel={novel}
                    onClick={(novel) => navigate(`/v2/novels/${novel.id}`)}
                    onUpdate={handleNovelUpdate}
                  />
                ))}
            </div>
          )}
        </div>

        {/* 创建小说对话框 */}
        <CreateNovelDialog 
          isOpen={showCreateDialog} 
          onOpenChange={setShowCreateDialog} 
          onCreateNovel={handleCreateNovel} 
        />
      </div>
    </V2Layout>
  );
};

export default NovelLibrary;