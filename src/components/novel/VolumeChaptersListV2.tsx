import React, { useState } from 'react';
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  FileText, 
  Edit2, 
  Trash2, 
  ChevronUp, 
  ChevronDown, 
  Plus,
  ChevronRight,
  ChevronDown as ChevronDownIcon,
  BookOpen,
  Save,
  X
} from 'lucide-react';
import { Novel, NovelVolume, NovelChapter } from '@/types/novel';
import { toast } from 'sonner';

interface VolumeChaptersListV2Props {
  novel: Novel;
  selectedChapterId: string | null;
  onSelectChapter: (chapterId: string) => void;
  onEditChapter: (chapterId: string, title: string, content: string) => void;
  onDeleteChapter: (chapterId: string) => void;
  onMoveChapterUp: (novelId: string, chapterId: string) => void;
  onMoveChapterDown: (novelId: string, chapterId: string) => void;
  onAddChapter: (volumeId: string) => void;
  onAddVolume: () => void;
  onUpdateVolumeTitle: (volumeId: string, title: string) => void;
  onDeleteVolume: (volumeId: string) => void;
  onMoveVolumeUp: (volumeId: string) => void;
  onMoveVolumeDown: (volumeId: string) => void;
}

// 数字转中文
function numberToChinese(num: number): string {
  const chars = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
  if (num === 10) return '十';
  if (num > 10 && num < 20) return '十' + chars[num - 10];
  if (num >= 20 && num < 100) {
    const tens = Math.floor(num / 10);
    const ones = num % 10;
    return chars[tens] + '十' + (ones > 0 ? chars[ones] : '');
  }
  return chars[num] || num.toString();
}

export function VolumeChaptersListV2({
  novel,
  selectedChapterId,
  onSelectChapter,
  onEditChapter,
  onDeleteChapter,
  onMoveChapterUp,
  onMoveChapterDown,
  onAddChapter,
  onAddVolume,
  onUpdateVolumeTitle,
  onDeleteVolume,
  onMoveVolumeUp,
  onMoveVolumeDown
}: VolumeChaptersListV2Props) {
  // 确保novel存在且有volumes属性
  if (!novel) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center text-gray-500">
          <p>小说数据加载中...</p>
        </div>
      </div>
    );
  }

  // 确保volumes存在
  if (!novel.volumes) {
    novel.volumes = [];
  }
  const [collapsedVolumes, setCollapsedVolumes] = useState<Set<string>>(new Set());
  const [editingVolumeId, setEditingVolumeId] = useState<string | null>(null);
  const [editingVolumeTitle, setEditingVolumeTitle] = useState('');

  const toggleVolumeCollapse = (volumeId: string) => {
    const newCollapsed = new Set(collapsedVolumes);
    if (newCollapsed.has(volumeId)) {
      newCollapsed.delete(volumeId);
    } else {
      newCollapsed.add(volumeId);
    }
    setCollapsedVolumes(newCollapsed);
  };

  const startEditingVolume = (volume: NovelVolume) => {
    setEditingVolumeId(volume.id);
    setEditingVolumeTitle(volume.title);
  };

  const saveVolumeTitle = async (volumeId: string) => {
    if (!editingVolumeTitle.trim()) {
      toast.error('卷标题不能为空');
      return;
    }

    try {
      await onUpdateVolumeTitle(volumeId, editingVolumeTitle);
      setEditingVolumeId(null);
      setEditingVolumeTitle('');
      toast.success('卷标题更新成功');
    } catch (error) {
      toast.error('更新卷标题失败');
    }
  };

  const cancelEditingVolume = () => {
    setEditingVolumeId(null);
    setEditingVolumeTitle('');
  };

  const handleDeleteVolume = async (volumeId: string) => {
    if (!confirm('确定要删除这个卷吗？删除后其中的所有章节也会被删除。')) return;
    
    try {
      await onDeleteVolume(volumeId);
      toast.success('卷删除成功');
    } catch (error) {
      toast.error('删除卷失败');
    }
  };

  const handleAddChapterToVolume = (volumeId: string) => {
    onAddChapter(volumeId);
  };

  return (
    <div className="h-full flex flex-col">
      {/* 标题和新建卷按钮 */}
      <div className="p-4 border-b bg-gray-50 flex items-center justify-between">
        <h2 className="text-lg font-semibold">章节结构</h2>
        <Button 
          size="sm" 
          onClick={onAddVolume}
          className="flex items-center gap-1"
        >
          <Plus className="h-4 w-4" />
          新建卷
        </Button>
      </div>

      {/* 卷和章节列表 */}
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-4">
          {novel.volumes && novel.volumes.length > 0 ? novel.volumes.map((volume, volumeIndex) => {
            const isCollapsed = collapsedVolumes.has(volume.id);
            const isEditing = editingVolumeId === volume.id;
            
            return (
              <div key={volume.id} className="bg-white rounded-lg border">
                {/* 卷标题行 */}
                <div className="p-3 bg-blue-50 rounded-t-lg border-b flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => toggleVolumeCollapse(volume.id)}
                    className="h-6 w-6 p-0"
                  >
                    {isCollapsed ? (
                      <ChevronRight className="h-4 w-4" />
                    ) : (
                      <ChevronDownIcon className="h-4 w-4" />
                    )}
                  </Button>
                  
                  <BookOpen className="h-4 w-4 text-blue-600 flex-shrink-0" />
                  
                  {isEditing ? (
                    <div className="flex-1 flex items-center gap-2">
                      <Input
                        value={editingVolumeTitle}
                        onChange={(e) => setEditingVolumeTitle(e.target.value)}
                        className="h-6 text-sm"
                        autoFocus
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            saveVolumeTitle(volume.id);
                          } else if (e.key === 'Escape') {
                            cancelEditingVolume();
                          }
                        }}
                      />
                      <Button size="sm" variant="ghost" onClick={() => saveVolumeTitle(volume.id)} className="h-6 w-6 p-0">
                        <Save className="h-3 w-3" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={cancelEditingVolume} className="h-6 w-6 p-0">
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ) : (
                    <div className="flex-1 font-medium text-sm">
                      第{numberToChinese(volumeIndex + 1)}卷 {volume.title}
                    </div>
                  )}
                  
                  {!isEditing && (
                    <div className="flex items-center gap-1">
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        onClick={() => onMoveVolumeUp(volume.id)}
                        disabled={volumeIndex === 0}
                        className="h-6 w-6 p-0"
                      >
                        <ChevronUp className="h-3 w-3" />
                      </Button>
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        onClick={() => onMoveVolumeDown(volume.id)}
                        disabled={volumeIndex === novel.volumes.length - 1}
                        className="h-6 w-6 p-0"
                      >
                        <ChevronDown className="h-3 w-3" />
                      </Button>
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        onClick={() => startEditingVolume(volume)}
                        className="h-6 w-6 p-0"
                      >
                        <Edit2 className="h-3 w-3" />
                      </Button>
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        onClick={() => handleDeleteVolume(volume.id)}
                        className="h-6 w-6 p-0 text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        onClick={() => handleAddChapterToVolume(volume.id)}
                        className="h-6 w-6 p-0 text-blue-500 hover:text-blue-700"
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                  )}
                </div>

                {/* 章节列表 */}
                {!isCollapsed && (
                  <div className="p-2">
                    {volume.chapters && volume.chapters.length > 0 ? volume.chapters.map((chapter, chapterIndex) => (
                      <div 
                        key={chapter.id}
                        className={`p-2 rounded transition-colors ${
                          selectedChapterId === chapter.id ? 'bg-blue-100 border border-blue-300' : 'hover:bg-gray-50'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <div className="w-4"></div> {/* 缩进 */}
                          <FileText className="h-4 w-4 text-gray-500 flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <div 
                              className="font-medium text-sm truncate cursor-pointer"
                              onClick={() => onSelectChapter(chapter.id)}
                            >
                              第{chapterIndex + 1}章 {chapter.title}
                            </div>
                          </div>
                          <div className="flex items-center gap-1">
                            <Button 
                              size="sm" 
                              variant="ghost" 
                              onClick={() => onEditChapter(chapter.id, chapter.title, chapter.content)}
                              className="h-6 w-6 p-0"
                            >
                              <Edit2 className="h-3 w-3" />
                            </Button>
                            <Button 
                              size="sm" 
                              variant="ghost" 
                              onClick={() => onDeleteChapter(chapter.id)}
                              className="h-6 w-6 p-0 text-red-500 hover:text-red-700"
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                            <Button 
                              size="sm" 
                              variant="ghost" 
                              onClick={() => onMoveChapterUp(novel.id, chapter.id)}
                              disabled={chapterIndex === 0}
                              className="h-6 w-6 p-0"
                            >
                              <ChevronUp className="h-3 w-3" />
                            </Button>
                            <Button 
                              size="sm" 
                              variant="ghost" 
                              onClick={() => onMoveChapterDown(novel.id, chapter.id)}
                              disabled={chapterIndex === volume.chapters.length - 1}
                              className="h-6 w-6 p-0"
                            >
                              <ChevronDown className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    )) : null}
                    
                    {(!volume.chapters || volume.chapters.length === 0) && (
                      <div className="text-center py-4 text-gray-500">
                        <FileText className="h-8 w-8 mx-auto mb-2 opacity-50" />
                        <p className="text-sm">该卷暂无章节</p>
                        <Button 
                          size="sm" 
                          variant="outline" 
                          onClick={() => handleAddChapterToVolume(volume.id)}
                          className="mt-2"
                        >
                          <Plus className="h-3 w-3 mr-1" />
                          添加章节
                        </Button>
                      </div>
                    )}
                </div>
                )}
              </div>
            );
          }) : null}
          
          {(!novel.volumes || novel.volumes.length === 0) && (
            <div className="text-center py-8 text-gray-500">
              <BookOpen className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>暂无卷</p>
              <p className="text-sm mt-1">点击"新建卷"开始构建小说结构</p>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}