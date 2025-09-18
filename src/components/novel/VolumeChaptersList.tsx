import React, { useState } from 'react';
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { 
  FileText, 
  Edit2, 
  Trash2, 
  ChevronUp, 
  ChevronDown, 
  Plus,
  ChevronRight,
  Save,
  X,
  BookOpen
} from 'lucide-react';
import { Novel, NovelVolume } from '@/types/novel';
import { toast } from 'sonner';

interface VolumeChaptersListProps {
  novel: Novel;
  selectedChapterId: string | null;
  onSelectChapter: (chapterId: string) => void;
  onEditChapter: (chapterId: string, title: string, content: string) => void;
  onDeleteChapter: (chapterId: string) => void;
  onMoveChapterUp: (chapterId: string) => void;
  onMoveChapterDown: (chapterId: string) => void;
  onAddChapter: (volumeId: string) => void;
  onAddVolume: () => void;
  onUpdateVolume: (volumeId: string, title: string) => void;
  onDeleteVolume: (volumeId: string) => void;
  onMoveVolumeUp: (volumeId: string) => void;
  onMoveVolumeDown: (volumeId: string) => void;
}

export function VolumeChaptersList({
  novel,
  selectedChapterId,
  onSelectChapter,
  onEditChapter,
  onDeleteChapter,
  onMoveChapterUp,
  onMoveChapterDown,
  onAddChapter,
  onAddVolume,
  onUpdateVolume,
  onDeleteVolume,
  onMoveVolumeUp,
  onMoveVolumeDown
}: VolumeChaptersListProps) {
  const [openVolumes, setOpenVolumes] = useState<Set<string>>(new Set());
  const [editingVolumeId, setEditingVolumeId] = useState<string | null>(null);
  const [editingVolumeTitle, setEditingVolumeTitle] = useState('');

  const toggleVolume = (volumeId: string) => {
    const newOpenVolumes = new Set(openVolumes);
    if (newOpenVolumes.has(volumeId)) {
      newOpenVolumes.delete(volumeId);
    } else {
      newOpenVolumes.add(volumeId);
    }
    setOpenVolumes(newOpenVolumes);
  };

  const handleVolumeEdit = (volume: NovelVolume) => {
    setEditingVolumeId(volume.id);
    setEditingVolumeTitle(volume.title);
  };

  const handleVolumeSave = async () => {
    if (!editingVolumeId || !editingVolumeTitle.trim()) {
      toast.error('卷标题不能为空');
      return;
    }

    try {
      await onUpdateVolume(editingVolumeId, editingVolumeTitle);
      setEditingVolumeId(null);
      setEditingVolumeTitle('');
      toast.success('卷标题更新成功');
    } catch (error) {
      console.error('更新卷标题失败:', error);
      toast.error('更新卷标题失败');
    }
  };

  const handleVolumeCancel = () => {
    setEditingVolumeId(null);
    setEditingVolumeTitle('');
  };

  const handleVolumeDelete = async (volumeId: string) => {
    const volume = novel.volumes.find(v => v.id === volumeId);
    if (volume && volume.chapters.length > 0) {
      if (!confirm('该卷包含章节，删除后章节也会被删除，确定要删除吗？')) return;
    } else {
      if (!confirm('确定要删除这一卷吗？')) return;
    }
    
    try {
      await onDeleteVolume(volumeId);
      toast.success('卷删除成功');
    } catch (error) {
      console.error('删除卷失败:', error);
      toast.error('删除卷失败');
    }
  };

  return (
    <div className="h-full flex flex-col">
      {/* 标题和操作栏 */}
      <div className="p-4 border-b bg-gray-50 flex items-center justify-between">
        <h2 className="text-lg font-semibold">作品相关</h2>
      </div>

      {/* 卷和章节列表 */}
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-2">
          {novel.volumes.map((volume, volumeIndex) => (
            <div key={volume.id} className="border rounded-lg bg-white">
              {/* 卷标题行 */}
              <div className="p-3 border-b">
                <div className="flex items-center gap-2">
                  <Collapsible
                    open={openVolumes.has(volume.id)}
                    onOpenChange={() => toggleVolume(volume.id)}
                  >
                    <CollapsibleTrigger asChild>
                      <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                        <ChevronRight 
                          className={`h-4 w-4 transition-transform ${
                            openVolumes.has(volume.id) ? 'rotate-90' : ''
                          }`} 
                        />
                      </Button>
                    </CollapsibleTrigger>
                  </Collapsible>
                  
                  <BookOpen className="h-4 w-4 text-blue-500 flex-shrink-0" />
                  
                  {editingVolumeId === volume.id ? (
                    <div className="flex-1 flex items-center gap-2">
                      <Input
                        value={editingVolumeTitle}
                        onChange={(e) => setEditingVolumeTitle(e.target.value)}
                        className="h-6 text-sm"
                        autoFocus
                      />
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={handleVolumeSave}
                        className="h-6 w-6 p-0"
                      >
                        <Save className="h-3 w-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={handleVolumeCancel}
                        className="h-6 w-6 p-0"
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ) : (
                    <div className="flex-1 flex items-center justify-between">
                      <span className="font-medium text-sm">{volume.title}</span>
                      <div className="flex items-center gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => onAddChapter(volume.id)}
                          className="h-6 w-6 p-0"
                          title="新建章节"
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleVolumeEdit(volume)}
                          className="h-6 w-6 p-0"
                          title="编辑卷名"
                        >
                          <Edit2 className="h-3 w-3" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleVolumeDelete(volume.id)}
                          className="h-6 w-6 p-0 text-red-500 hover:text-red-700"
                          title="删除卷"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => onMoveVolumeUp(volume.id)}
                          disabled={volumeIndex === 0}
                          className="h-6 w-6 p-0"
                          title="上移卷"
                        >
                          <ChevronUp className="h-3 w-3" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => onMoveVolumeDown(volume.id)}
                          disabled={volumeIndex === novel.volumes.length - 1}
                          className="h-6 w-6 p-0"
                          title="下移卷"
                        >
                          <ChevronDown className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* 章节列表 */}
              <Collapsible open={openVolumes.has(volume.id)}>
                <CollapsibleContent>
                  <div className="p-2 space-y-1">
                    {volume.chapters.map((chapter, chapterIndex) => (
                      <div
                        key={chapter.id}
                        className={`p-2 rounded border transition-colors ${
                          selectedChapterId === chapter.id ? 'border-blue-500 bg-blue-50' : 'hover:bg-gray-50'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <div className="w-6"></div> {/* 缩进 */}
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
                              title="编辑章节"
                            >
                              <Edit2 className="h-3 w-3" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => onDeleteChapter(chapter.id)}
                              className="h-6 w-6 p-0 text-red-500 hover:text-red-700"
                              title="删除章节"
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => onMoveChapterUp(chapter.id)}
                              disabled={chapterIndex === 0}
                              className="h-6 w-6 p-0"
                              title="上移章节"
                            >
                              <ChevronUp className="h-3 w-3" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => onMoveChapterDown(chapter.id)}
                              disabled={chapterIndex === volume.chapters.length - 1}
                              className="h-6 w-6 p-0"
                              title="下移章节"
                            >
                              <ChevronDown className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                    
                    {volume.chapters.length === 0 && (
                      <div className="text-center py-4 text-gray-500">
                        <div className="w-6"></div> {/* 缩进 */}
                        <FileText className="h-8 w-8 mx-auto mb-2 opacity-50" />
                        <p className="text-sm">暂无章节</p>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => onAddChapter(volume.id)}
                          className="mt-2"
                        >
                          <Plus className="h-3 w-3 mr-1" />
                          新建章节
                        </Button>
                      </div>
                    )}
                  </div>
                </CollapsibleContent>
              </Collapsible>
            </div>
          ))}

          {/* 新建卷按钮 */}
          <div className="pt-4">
            <Button
              variant="outline"
              onClick={onAddVolume}
              className="w-full flex items-center gap-2"
            >
              <Plus className="h-4 w-4" />
              新建卷
            </Button>
          </div>

          {novel.volumes.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <BookOpen className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>暂无卷</p>
              <p className="text-sm mt-1">点击"新建卷"开始创作</p>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}