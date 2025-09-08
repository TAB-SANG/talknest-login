import React, { useState } from 'react';
import { V2Layout } from '@/components/v2/layout/V2Layout';
import { Button } from '@/components/ui/button';
import { Plus, Upload, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useNovel } from '@/contexts/NovelContext';
import CreateNovelDialog from '@/components/novel/CreateNovelDialog';
import { useNavigate } from 'react-router-dom';

const NovelLibrary = () => {
  const {
    novels,
    createNovel,
    importNovels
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
        <div className="min-h-[500px] bg-background rounded-lg border">
          {/* 这里是主要的内容区域，目前为空白 */}
          <div className="p-8 text-center text-muted-foreground">
            <p>内容区域</p>
          </div>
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