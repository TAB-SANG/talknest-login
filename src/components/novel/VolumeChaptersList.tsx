import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Novel, NovelVolume, NovelChapter } from '@/types/novel';
import { ChevronDown, ChevronRight, Plus, Edit2, Trash2, ChevronUp, ChevronDown as ChevronDownIcon } from 'lucide-react';

interface VolumeChaptersListProps {
  novel: Novel;
  selectedChapter: NovelChapter | null;
  onSelectChapter: (chapter: NovelChapter) => void;
  onAddVolume: () => void;
  onAddChapter: (volumeId: string) => void;
  onEditVolume: (volumeId: string, title: string) => void;
  onDeleteVolume: (volumeId: string) => void;
  onMoveVolumeUp: (volumeId: string) => void;
  onMoveVolumeDown: (volumeId: string) => void;
  onEditChapter: (chapter: NovelChapter) => void;
  onDeleteChapter: (chapterId: string) => void;
  onMoveChapterUp: (volumeId: string, chapterId: string) => void;
  onMoveChapterDown: (volumeId: string, chapterId: string) => void;
}

export function VolumeChaptersList({
  novel,
  selectedChapter,
  onSelectChapter,
  onAddVolume,
  onAddChapter,
  onEditVolume,
  onDeleteVolume,
  onMoveVolumeUp,
  onMoveVolumeDown,
  onEditChapter,
  onDeleteChapter,
  onMoveChapterUp,
  onMoveChapterDown
}: VolumeChaptersListProps) {
  const [collapsedVolumes, setCollapsedVolumes] = useState<Set<string>>(new Set());
  const [editingVolume, setEditingVolume] = useState<string | null>(null);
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
    setEditingVolume(volume.id);
    setEditingVolumeTitle(volume.title);
  };

  const saveVolumeTitle = (volumeId: string) => {
    if (editingVolumeTitle.trim()) {
      onEditVolume(volumeId, editingVolumeTitle.trim());
    }
    setEditingVolume(null);
    setEditingVolumeTitle('');
  };

  const cancelEditingVolume = () => {
    setEditingVolume(null);
    setEditingVolumeTitle('');
  };

  return (
    <div className="p-4 space-y-2">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">作品相关</h3>
        <Button
          onClick={onAddVolume}
          size="sm"
          variant="outline"
          className="h-8"
        >
          <Plus className="h-4 w-4 mr-1" />
          新建卷
        </Button>
      </div>

      <div className="space-y-2">
        {novel.volumes.map((volume, volumeIndex) => (
          <div key={volume.id} className="border rounded-lg">
            {/* Volume Header */}
            <div className="flex items-center p-2 bg-muted/50">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => toggleVolumeCollapse(volume.id)}
                className="h-6 w-6 p-0 mr-2"
              >
                {collapsedVolumes.has(volume.id) ? (
                  <ChevronRight className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </Button>

              <div className="flex-1">
                {editingVolume === volume.id ? (
                  <div className="flex items-center gap-2">
                    <Input
                      value={editingVolumeTitle}
                      onChange={(e) => setEditingVolumeTitle(e.target.value)}
                      className="h-6 text-sm"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') saveVolumeTitle(volume.id);
                        if (e.key === 'Escape') cancelEditingVolume();
                      }}
                      autoFocus
                    />
                    <Button
                      size="sm"
                      onClick={() => saveVolumeTitle(volume.id)}
                      className="h-6 px-2"
                    >
                      保存
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={cancelEditingVolume}
                      className="h-6 px-2"
                    >
                      取消
                    </Button>
                  </div>
                ) : (
                  <span
                    className="font-medium cursor-pointer hover:text-primary"
                    onClick={() => startEditingVolume(volume)}
                  >
                    {volume.title}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1 ml-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onMoveVolumeUp(volume.id)}
                  disabled={volumeIndex === 0}
                  className="h-6 w-6 p-0"
                >
                  <ChevronUp className="h-3 w-3" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onMoveVolumeDown(volume.id)}
                  disabled={volumeIndex === novel.volumes.length - 1}
                  className="h-6 w-6 p-0"
                >
                  <ChevronDownIcon className="h-3 w-3" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => startEditingVolume(volume)}
                  className="h-6 w-6 p-0"
                >
                  <Edit2 className="h-3 w-3" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onDeleteVolume(volume.id)}
                  className="h-6 w-6 p-0 text-destructive hover:text-destructive"
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onAddChapter(volume.id)}
                  className="h-6 w-6 p-0"
                >
                  <Plus className="h-3 w-3" />
                </Button>
              </div>
            </div>

            {/* Chapters List */}
            {!collapsedVolumes.has(volume.id) && (
              <div className="pl-6">
                {volume.chapters.map((chapter, chapterIndex) => (
                  <div
                    key={chapter.id}
                    className={`flex items-center p-2 cursor-pointer hover:bg-muted/50 ${
                      selectedChapter?.id === chapter.id ? 'bg-primary/10' : ''
                    }`}
                    onClick={() => onSelectChapter(chapter)}
                  >
                    <span className="flex-1 text-sm">{chapter.title}</span>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          onMoveChapterUp(volume.id, chapter.id);
                        }}
                        disabled={chapterIndex === 0}
                        className="h-6 w-6 p-0"
                      >
                        <ChevronUp className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          onMoveChapterDown(volume.id, chapter.id);
                        }}
                        disabled={chapterIndex === volume.chapters.length - 1}
                        className="h-6 w-6 p-0"
                      >
                        <ChevronDownIcon className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          onEditChapter(chapter);
                        }}
                        className="h-6 w-6 p-0"
                      >
                        <Edit2 className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteChapter(chapter.id);
                        }}
                        className="h-6 w-6 p-0 text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                ))}
                {volume.chapters.length === 0 && (
                  <div className="p-2 text-sm text-muted-foreground italic">
                    暂无章节
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}