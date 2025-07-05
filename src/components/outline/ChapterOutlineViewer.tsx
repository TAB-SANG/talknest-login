import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { 
  Edit, 
  Save, 
  X, 
  Trash2, 
  Clock,
  Hash,
  FileText,
  Download
} from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { ChapterOutlineFile, ChapterOutline } from '@/types/outline';

interface ChapterOutlineViewerProps {
  file: ChapterOutlineFile | null;
  onUpdateChapter: (fileId: string, chapterId: string, updatedChapter: Partial<ChapterOutline>) => void;
  onDeleteChapter: (fileId: string, chapterId: string) => void;
  onExport: (fileId: string) => void;
}

const ChapterOutlineViewer: React.FC<ChapterOutlineViewerProps> = ({
  file,
  onUpdateChapter,
  onDeleteChapter,
  onExport
}) => {
  const [editingChapter, setEditingChapter] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [editingContent, setEditingContent] = useState('');
  const [deleteDialog, setDeleteDialog] = useState<{ 
    isOpen: boolean; 
    chapterId: string; 
    chapterTitle: string; 
  }>({
    isOpen: false,
    chapterId: '',
    chapterTitle: ''
  });

  if (!file) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center text-muted-foreground">
          <FileText className="h-16 w-16 mx-auto mb-4 opacity-50" />
          <h3 className="text-lg font-medium mb-2">选择章纲文件</h3>
          <p>从左侧选择一个章纲文件来查看详细内容</p>
        </div>
      </div>
    );
  }

  const handleEditStart = (chapter: ChapterOutline) => {
    setEditingChapter(chapter.id);
    setEditingTitle(chapter.title);
    setEditingContent(chapter.content);
  };

  const handleEditSave = () => {
    if (!editingChapter || !file) return;
    
    onUpdateChapter(file.id, editingChapter, {
      title: editingTitle.trim(),
      content: editingContent.trim()
    });
    
    setEditingChapter(null);
    setEditingTitle('');
    setEditingContent('');
  };

  const handleEditCancel = () => {
    setEditingChapter(null);
    setEditingTitle('');
    setEditingContent('');
  };

  const handleDeleteClick = (chapter: ChapterOutline) => {
    setDeleteDialog({
      isOpen: true,
      chapterId: chapter.id,
      chapterTitle: chapter.title
    });
  };

  const handleDeleteConfirm = () => {
    if (!file) return;
    
    onDeleteChapter(file.id, deleteDialog.chapterId);
    setDeleteDialog({ isOpen: false, chapterId: '', chapterTitle: '' });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('zh-CN');
  };

  return (
    <div className="h-full flex flex-col">
      {/* 文件信息头部 */}
      <div className="p-6 border-b bg-muted/20">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-bold mb-2">{file.name}</h2>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <Hash className="h-4 w-4" />
                <span>{file.totalChapters} 章节</span>
              </div>
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                <span>更新于 {formatDate(file.updatedAt)}</span>
              </div>
              {file.sourceOutlineName && (
                <Badge variant="secondary">
                  来源: {file.sourceOutlineName}
                </Badge>
              )}
            </div>
          </div>
          <Button
            variant="outline"
            onClick={() => onExport(file.id)}
          >
            <Download className="h-4 w-4 mr-2" />
            导出
          </Button>
        </div>
      </div>

      {/* 章节列表 */}
      <ScrollArea className="flex-1">
        <div className="p-6 space-y-4">
          {file.chapters.length === 0 ? (
            <div className="text-center text-muted-foreground py-12">
              <FileText className="h-16 w-16 mx-auto mb-4 opacity-50" />
              <h3 className="text-lg font-medium mb-2">暂无章节</h3>
              <p>这个章纲文件还没有任何章节内容</p>
            </div>
          ) : (
            file.chapters
              .sort((a, b) => a.chapterNumber - b.chapterNumber)
              .map((chapter) => (
                <Card key={chapter.id} className="relative">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        {editingChapter === chapter.id ? (
                          <Input
                            value={editingTitle}
                            onChange={(e) => setEditingTitle(e.target.value)}
                            className="font-medium"
                            placeholder="章节标题"
                          />
                        ) : (
                          <CardTitle className="text-lg">
                            第{chapter.chapterNumber}章 {chapter.title}
                          </CardTitle>
                        )}
                      </div>
                      
                      <div className="flex gap-2 ml-4">
                        {editingChapter === chapter.id ? (
                          <>
                            <Button size="sm" onClick={handleEditSave}>
                              <Save className="h-4 w-4" />
                            </Button>
                            <Button size="sm" variant="outline" onClick={handleEditCancel}>
                              <X className="h-4 w-4" />
                            </Button>
                          </>
                        ) : (
                          <>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => handleEditStart(chapter)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => handleDeleteClick(chapter)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  
                  <CardContent>
                    {editingChapter === chapter.id ? (
                      <Textarea
                        value={editingContent}
                        onChange={(e) => setEditingContent(e.target.value)}
                        rows={8}
                        placeholder="章节内容"
                        className="resize-none"
                      />
                    ) : (
                      <div className="space-y-3">
                        <p className="text-sm leading-relaxed whitespace-pre-wrap">
                          {chapter.content}
                        </p>
                        <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t">
                          <span>字数: {chapter.content.length}</span>
                          <span>创建于 {formatDate(chapter.createdAt)}</span>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))
          )}
        </div>
      </ScrollArea>

      {/* 删除确认对话框 */}
      <AlertDialog 
        open={deleteDialog.isOpen} 
        onOpenChange={(open) => !open && setDeleteDialog({ isOpen: false, chapterId: '', chapterTitle: '' })}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除章节</AlertDialogTitle>
            <AlertDialogDescription>
              确定要删除章节 "{deleteDialog.chapterTitle}" 吗？此操作无法撤销。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirm}>删除</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default ChapterOutlineViewer;