import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import {
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Edit3,
  Plus,
  Trash2,
  Save,
  X
} from 'lucide-react';
import { NovelVolume } from '@/hooks/novel/useVolumeOperations';
import { NovelChapter } from '@/types/novel';
import { toast } from 'sonner';

interface VolumeChapterTreeProps {
  volumes: NovelVolume[];
  chapters: NovelChapter[];
  selectedChapterId: string | null;
  onSelectChapter: (chapterId: string) => void;
  onCreateVolume: () => void;
  onCreateChapter: (volumeId?: string) => void;
  onUpdateVolumeTitle: (volumeId: string, title: string) => void;
  onUpdateChapterTitle: (chapterId: string, title: string) => void;
  onDeleteVolume: (volumeId: string) => void;
  onDeleteChapter: (chapterId: string) => void;
  onMoveVolumeUp: (volumeId: string) => void;
  onMoveVolumeDown: (volumeId: string) => void;
  onMoveChapterUp: (chapterId: string) => void;
  onMoveChapterDown: (chapterId: string) => void;
}

const VolumeChapterTree: React.FC<VolumeChapterTreeProps> = ({
  volumes,
  chapters,
  selectedChapterId,
  onSelectChapter,
  onCreateVolume,
  onCreateChapter,
  onUpdateVolumeTitle,
  onUpdateChapterTitle,
  onDeleteVolume,
  onDeleteChapter,
  onMoveVolumeUp,
  onMoveVolumeDown,
  onMoveChapterUp,
  onMoveChapterDown
}) => {
  const [expandedVolumes, setExpandedVolumes] = useState<Set<string>>(new Set());
  const [editingVolumeId, setEditingVolumeId] = useState<string | null>(null);
  const [editingChapterId, setEditingChapterId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');

  const toggleVolumeExpansion = (volumeId: string) => {
    const newExpanded = new Set(expandedVolumes);
    if (newExpanded.has(volumeId)) {
      newExpanded.delete(volumeId);
    } else {
      newExpanded.add(volumeId);
    }
    setExpandedVolumes(newExpanded);
  };

  const startEditingVolume = (volume: NovelVolume) => {
    setEditingVolumeId(volume.id);
    const titleWithoutPrefix = volume.title.replace(/^第\d+卷\s*/, '');
    setEditingTitle(titleWithoutPrefix);
  };

  const startEditingChapter = (chapter: NovelChapter) => {
    setEditingChapterId(chapter.id);
    const titleWithoutPrefix = chapter.title.replace(/^第\d+章\s*/, '');
    setEditingTitle(titleWithoutPrefix);
  };

  const saveVolumeTitle = async () => {
    if (editingVolumeId) {
      try {
        await onUpdateVolumeTitle(editingVolumeId, editingTitle);
        setEditingVolumeId(null);
        setEditingTitle('');
      } catch (error) {
        toast.error('更新卷标题失败');
      }
    }
  };

  const saveChapterTitle = async () => {
    if (editingChapterId) {
      try {
        await onUpdateChapterTitle(editingChapterId, editingTitle);
        setEditingChapterId(null);
        setEditingTitle('');
      } catch (error) {
        toast.error('更新章节标题失败');
      }
    }
  };

  const cancelEditing = () => {
    setEditingVolumeId(null);
    setEditingChapterId(null);
    setEditingTitle('');
  };

  const getVolumeChapters = (volumeId: string) => {
    return chapters.filter(ch => ch.volume_id === volumeId).sort((a, b) => a.position - b.position);
  };

  const getIndependentChapters = () => {
    return chapters.filter(ch => !ch.volume_id).sort((a, b) => a.position - b.position);
  };

  return (
    <div className="w-80 border-r bg-muted/10 flex flex-col">
      {/* 顶部操作栏 */}
      <div className="p-4 border-b">
        <div className="flex gap-2">
          <Button size="sm" onClick={onCreateVolume} className="flex-1">
            <Plus className="w-4 h-4 mr-1" />
            新建卷
          </Button>
          <Button size="sm" variant="outline" onClick={() => onCreateChapter()} className="flex-1">
            <Plus className="w-4 h-4 mr-1" />
            新建章节
          </Button>
        </div>
      </div>

      {/* 卷章节树 */}
      <ScrollArea className="flex-1">
        <div className="p-2">
          {/* 渲染卷 */}
          {volumes.map((volume, volumeIndex) => {
            const volumeChapters = getVolumeChapters(volume.id);
            const isExpanded = expandedVolumes.has(volume.id);
            const isEditing = editingVolumeId === volume.id;

            return (
              <div key={volume.id} className="mb-2">
                {/* 卷标题行 */}
                <div className="flex items-center gap-1 p-2 rounded bg-accent/20 hover:bg-accent/30">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="p-0 w-5 h-5"
                    onClick={() => toggleVolumeExpansion(volume.id)}
                  >
                    {isExpanded ? (
                      <ChevronDown className="w-4 h-4" />
                    ) : (
                      <ChevronRight className="w-4 h-4" />
                    )}
                  </Button>

                  {isEditing ? (
                    <div className="flex items-center gap-1 flex-1">
                      <span className="text-sm font-medium">第{volume.position}卷</span>
                      <Input
                        value={editingTitle}
                        onChange={(e) => setEditingTitle(e.target.value)}
                        className="h-6 text-sm flex-1"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            saveVolumeTitle();
                          } else if (e.key === 'Escape') {
                            cancelEditing();
                          }
                        }}
                        autoFocus
                      />
                      <Button variant="ghost" size="sm" className="p-0 w-5 h-5" onClick={saveVolumeTitle}>
                        <Save className="w-3 h-3" />
                      </Button>
                      <Button variant="ghost" size="sm" className="p-0 w-5 h-5" onClick={cancelEditing}>
                        <X className="w-3 h-3" />
                      </Button>
                    </div>
                  ) : (
                    <>
                      <span className="text-sm font-medium flex-1 cursor-pointer" onClick={() => toggleVolumeExpansion(volume.id)}>
                        第{volume.position}卷 {volume.title.replace(/^第\d+卷\s*/, '')}
                        <span className="text-xs text-muted-foreground ml-1">({volumeChapters.length}章)</span>
                      </span>
                      <div className="flex gap-1">
                        {volumeIndex > 0 && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="p-0 w-5 h-5"
                            onClick={() => onMoveVolumeUp(volume.id)}
                          >
                            <ChevronUp className="w-3 h-3" />
                          </Button>
                        )}
                        {volumeIndex < volumes.length - 1 && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="p-0 w-5 h-5"
                            onClick={() => onMoveVolumeDown(volume.id)}
                          >
                            <ChevronUp className="w-3 h-3 rotate-180" />
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          className="p-0 w-5 h-5"
                          onClick={() => startEditingVolume(volume)}
                        >
                          <Edit3 className="w-3 h-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="p-0 w-5 h-5"
                          onClick={() => onDeleteVolume(volume.id)}
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="p-0 w-5 h-5"
                          onClick={() => onCreateChapter(volume.id)}
                        >
                          <Plus className="w-3 h-3" />
                        </Button>
                      </div>
                    </>
                  )}
                </div>

                {/* 卷下的章节 */}
                {isExpanded && (
                  <div className="ml-6 mt-1">
                    {volumeChapters.map((chapter, chapterIndex) => {
                      const isChapterEditing = editingChapterId === chapter.id;
                      return (
                        <div
                          key={chapter.id}
                          className={`flex items-center gap-1 p-1 rounded text-sm cursor-pointer hover:bg-accent/20 ${
                            selectedChapterId === chapter.id ? 'bg-accent' : ''
                          }`}
                        >
                          {isChapterEditing ? (
                            <div className="flex items-center gap-1 flex-1">
                          <span>第{chapter.position}章</span>
                              <Input
                                value={editingTitle}
                                onChange={(e) => setEditingTitle(e.target.value)}
                                className="h-6 text-sm flex-1"
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    saveChapterTitle();
                                  } else if (e.key === 'Escape') {
                                    cancelEditing();
                                  }
                                }}
                                autoFocus
                              />
                              <Button variant="ghost" size="sm" className="p-0 w-4 h-4" onClick={saveChapterTitle}>
                                <Save className="w-3 h-3" />
                              </Button>
                              <Button variant="ghost" size="sm" className="p-0 w-4 h-4" onClick={cancelEditing}>
                                <X className="w-3 h-3" />
                              </Button>
                            </div>
                          ) : (
                            <>
                          <span className="flex-1" onClick={() => onSelectChapter(chapter.id)}>
                            第{chapter.position}章 {chapter.title.replace(/^第\d+章\s*/, '')}
                          </span>
                              <div className="flex gap-1">
                                {chapterIndex > 0 && (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="p-0 w-4 h-4"
                                    onClick={() => onMoveChapterUp(chapter.id)}
                                  >
                                    <ChevronUp className="w-3 h-3" />
                                  </Button>
                                )}
                                {chapterIndex < volumeChapters.length - 1 && (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="p-0 w-4 h-4"
                                    onClick={() => onMoveChapterDown(chapter.id)}
                                  >
                                    <ChevronUp className="w-3 h-3 rotate-180" />
                                  </Button>
                                )}
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="p-0 w-4 h-4"
                                  onClick={() => startEditingChapter(chapter)}
                                >
                                  <Edit3 className="w-3 h-3" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="p-0 w-4 h-4"
                                  onClick={() => onDeleteChapter(chapter.id)}
                                >
                                  <Trash2 className="w-3 h-3" />
                                </Button>
                              </div>
                            </>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}

          {/* 独立章节（不属于任何卷） */}
          {getIndependentChapters().length > 0 && (
            <>
              {volumes.length > 0 && <Separator className="my-3" />}
              <div className="space-y-1">
                <div className="text-sm font-medium text-muted-foreground mb-2">独立章节</div>
                {getIndependentChapters().map((chapter, chapterIndex) => {
                  const isChapterEditing = editingChapterId === chapter.id;
                  return (
                    <div
                      key={chapter.id}
                      className={`flex items-center gap-1 p-1 rounded text-sm cursor-pointer hover:bg-accent/20 ${
                        selectedChapterId === chapter.id ? 'bg-accent' : ''
                      }`}
                    >
                      {isChapterEditing ? (
                        <div className="flex items-center gap-1 flex-1">
                          <span>第{chapter.position}章</span>
                          <Input
                            value={editingTitle}
                            onChange={(e) => setEditingTitle(e.target.value)}
                            className="h-6 text-sm flex-1"
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                saveChapterTitle();
                              } else if (e.key === 'Escape') {
                                cancelEditing();
                              }
                            }}
                            autoFocus
                          />
                          <Button variant="ghost" size="sm" className="p-0 w-4 h-4" onClick={saveChapterTitle}>
                            <Save className="w-3 h-3" />
                          </Button>
                          <Button variant="ghost" size="sm" className="p-0 w-4 h-4" onClick={cancelEditing}>
                            <X className="w-3 h-3" />
                          </Button>
                        </div>
                      ) : (
                        <>
                          <span className="flex-1" onClick={() => onSelectChapter(chapter.id)}>
                            第{chapter.position}章 {chapter.title.replace(/^第\d+章\s*/, '')}
                          </span>
                          <div className="flex gap-1">
                            {chapterIndex > 0 && (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="p-0 w-4 h-4"
                                onClick={() => onMoveChapterUp(chapter.id)}
                              >
                                <ChevronUp className="w-3 h-3" />
                              </Button>
                            )}
                            {chapterIndex < getIndependentChapters().length - 1 && (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="p-0 w-4 h-4"
                                onClick={() => onMoveChapterDown(chapter.id)}
                              >
                                <ChevronUp className="w-3 h-3 rotate-180" />
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              size="sm"
                              className="p-0 w-4 h-4"
                              onClick={() => startEditingChapter(chapter)}
                            >
                              <Edit3 className="w-3 h-3" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="p-0 w-4 h-4"
                              onClick={() => onDeleteChapter(chapter.id)}
                            >
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </ScrollArea>
    </div>
  );
};

export default VolumeChapterTree;