import React, { useState } from 'react';
import { V2Layout } from '@/components/v2/layout/V2Layout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BookOpen, Plus, Search, Filter, Upload } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useNovel } from '@/contexts/NovelContext';
import NovelList from '@/components/novel/NovelList';
import NovelSearch from '@/components/novel/NovelSearch';
import CreateNovelDialog from '@/components/novel/CreateNovelDialog';
import { useNavigate } from 'react-router-dom';

const NovelLibrary = () => {
  const { novels, createNovel, deleteNovel, importNovels } = useNovel();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingNovelId, setEditingNovelId] = useState<string | null>(null);

  const handleCreateNovel = async (title: string, description: string) => {
    await createNovel(title, description);
    setShowCreateDialog(false);
  };

  const handleNovelClick = (novel: any) => {
    navigate(`/novel/${novel.id}`);
  };

  const handleEditNovel = (novel: any) => {
    setEditingNovelId(novel.id);
  };

  const handleDeleteNovel = async (novelId: string) => {
    await deleteNovel(novelId);
  };

  const handleImportNovels = async () => {
    await importNovels();
  };

  const handleGenerateOutline = () => {
    navigate('/v2/outlines');
  };

  const handleOutlineLibrary = () => {
    navigate('/v2/chapter-outlines');
  };

  return (
    <V2Layout>
      <div className="space-y-6">
        {/* 页面标题 */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <BookOpen className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">小说库</h1>
              <p className="text-muted-foreground">管理您的小说作品</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => setShowCreateDialog(true)} className="gap-2">
              <Plus className="w-4 h-4" />
              新建作品
            </Button>
            <Button variant="outline" onClick={handleGenerateOutline}>
              生成大纲
            </Button>
            <Button variant="outline" onClick={handleOutlineLibrary}>
              大纲文件库
            </Button>
            <Button variant="outline" onClick={handleImportNovels} className="gap-2">
              <Upload className="w-4 h-4" />
              本地导入
            </Button>
          </div>
        </div>

        {/* 搜索栏 */}
        <NovelSearch
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onCreateClick={() => setShowCreateDialog(true)}
        />

        {/* 小说列表 */}
        <NovelList
          novels={novels}
          searchQuery={searchQuery}
          onNovelClick={handleNovelClick}
          onCreateClick={() => setShowCreateDialog(true)}
          onEditClick={handleEditNovel}
          onDeleteClick={handleDeleteNovel}
          editingNovelId={editingNovelId}
        />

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