
import React from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Check, X } from 'lucide-react';
import { format } from 'date-fns';
import { Novel, NovelChapter } from '@/types/novel';

interface ChapterViewerProps {
  novel: Novel;
  selectedChapter: NovelChapter | null;
  editingChapterId: string | null;
  editingTitle: string;
  editingContent: string;
  isSummaryProcessing: boolean;
  onSaveEdit: () => void;
  onCancelEdit: () => void;
  onGenerateSummary: () => void;
  setEditingTitle: (title: string) => void;
  setEditingContent: (content: string) => void;
}

export function ChapterViewer({
  novel,
  selectedChapter,
  editingChapterId,
  editingTitle,
  editingContent,
  isSummaryProcessing,
  onSaveEdit,
  onCancelEdit,
  onGenerateSummary,
  setEditingTitle,
  setEditingContent
}: ChapterViewerProps) {
  if (editingChapterId) {
    // 编辑章节模式
    return (
      <div className="h-full flex flex-col">
        <div className="p-4 border-b bg-gray-50 flex items-center justify-between">
          <h2 className="text-lg font-semibold">编辑章节</h2>
          <div className="flex gap-2">
            <Button size="sm" onClick={onSaveEdit}>
              <Check className="h-4 w-4 mr-1" />
              保存
            </Button>
            <Button size="sm" variant="outline" onClick={onCancelEdit}>
              <X className="h-4 w-4 mr-1" />
              取消
            </Button>
          </div>
        </div>
        <div className="flex-1 p-4 space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700 mb-2 block">
              章节标题
            </label>
            <Input
              value={editingTitle}
              onChange={(e) => setEditingTitle(e.target.value)}
              placeholder="输入章节标题"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 mb-2 block">
              章节内容
            </label>
            <Textarea
              value={editingContent}
              onChange={(e) => setEditingContent(e.target.value)}
              placeholder="输入章节内容"
              className="min-h-[400px] resize-none"
            />
          </div>
        </div>
      </div>
    );
  }

  if (selectedChapter) {
    // 查看章节模式
    return (
      <div className="h-full flex flex-col">
        <div className="p-4 border-b bg-gray-50">
          <h2 className="text-lg font-semibold">{selectedChapter.title}</h2>
        </div>
        <div className="flex-1 p-4">
          <div className="whitespace-pre-wrap text-sm leading-relaxed">
            {selectedChapter.content}
          </div>
        </div>
      </div>
    );
  }

  // 摘要模式
  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b bg-gray-50 flex items-center justify-between">
        <h2 className="text-lg font-semibold">章节总结</h2>
        <Button 
          onClick={onGenerateSummary} 
          disabled={isSummaryProcessing}
          size="sm"
          variant="outline"
        >
          {isSummaryProcessing ? '生成中...' : '生成摘要'}
        </Button>
      </div>

      <div className="flex-1 p-4">
        <div className="h-full flex flex-col">
          <div className="mb-3">
            <label className="text-sm font-medium text-gray-700 mb-2 block">
              摘要内容
            </label>
          </div>
          
          <div className="flex-1 bg-yellow-50 rounded-lg p-4 border">
            <div className="space-y-4">
              <div>
                <h3 className="font-medium text-sm mb-2">《{novel.title}》摘要</h3>
                <div className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                  {novel.summary || '暂无摘要，点击"生成摘要"按钮生成AI摘要。'}
                </div>
              </div>
              
              {novel.summary && (
                <div className="border-t pt-3">
                  <h4 className="font-medium text-sm mb-2 text-gray-800">章节统计：</h4>
                  <div className="text-sm text-gray-700 space-y-1">
                    <div>总章节数：{novel.chapters.length}</div>
                    <div>总字数：{novel.chapters.reduce((total, chapter) => total + (chapter.content?.length || 0), 0)}</div>
                    <div>最后更新：{format(new Date(novel.updatedAt), 'yyyy-MM-dd HH:mm')}</div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 text-xs text-gray-600 bg-gray-50 rounded p-3">
            摘要AI会根据已有的章节内容自动生成小说摘要，帮助您更好地把握故事脉络和人物发展。摘要将作为写作AI的参考，确保后续章节的连贯性。
          </div>
        </div>
      </div>
    </div>
  );
}
