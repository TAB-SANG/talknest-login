import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { V2Layout } from '@/components/v2/layout/V2Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from '@/components/ui/resizable';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  ArrowLeft,
  Upload,
  Plus,
  Edit3,
  Trash2,
  ChevronUp,
  ChevronDown,
  BookOpen,
  Save,
  X
} from 'lucide-react';
import { useNovel } from '@/contexts/NovelContext';
import { useAuth } from '@/hooks/useAuth';

const NovelDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { novels, updateChapter, deleteChapter, moveChapterUp, moveChapterDown, addChapter } = useNovel();
  const { user } = useAuth();
  
  const [selectedChapterId, setSelectedChapterId] = useState<string | null>(null);
  const [editingChapterId, setEditingChapterId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [editingContent, setEditingContent] = useState('');
  
  // 获取当前小说
  const novel = novels.find(n => n.id === id);

  const handleBackToNovels = () => {
    navigate('/v2/novels');
  };

  // 如果小说不存在，显示错误信息
  if (!novel) {
    return (
      <V2Layout>
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">小说不存在</h1>
            <p className="text-muted-foreground mb-4">您访问的小说可能已被删除或不存在。</p>
            <Button onClick={handleBackToNovels}>
              返回小说库
            </Button>
          </div>
        </div>
      </V2Layout>
    );
  }

  const selectedChapter = selectedChapterId ? novel.chapters.find(c => c.id === selectedChapterId) : null;

  const handleSelectChapter = (chapterId: string) => {
    if (editingChapterId) {
      toast.error('请先保存当前编辑的章节');
      return;
    }
    setSelectedChapterId(chapterId);
  };

  const handleEditChapter = (chapterId: string, title: string, content: string) => {
    setEditingChapterId(chapterId);
    setEditingTitle(title);
    setEditingContent(content);
    setSelectedChapterId(null);
  };

  const handleSaveEdit = async () => {
    if (!editingChapterId || !editingTitle.trim()) {
      toast.error('章节标题不能为空');
      return;
    }

    try {
      await updateChapter(novel.id, editingChapterId, editingTitle, editingContent);
      setEditingChapterId(null);
      setEditingTitle('');
      setEditingContent('');
      toast.success('章节保存成功');
    } catch (error) {
      console.error('保存章节失败:', error);
      toast.error('保存章节失败');
    }
  };

  const handleCancelEdit = () => {
    setEditingChapterId(null);
    setEditingTitle('');
    setEditingContent('');
  };

  const handleDeleteChapter = async (chapterId: string) => {
    if (!confirm('确定要删除这个章节吗？')) return;
    
    try {
      await deleteChapter(novel.id, chapterId);
      if (selectedChapterId === chapterId) {
        setSelectedChapterId(null);
      }
      if (editingChapterId === chapterId) {
        handleCancelEdit();
      }
      toast.success('章节删除成功');
    } catch (error) {
      console.error('删除章节失败:', error);
      toast.error('删除章节失败');
    }
  };

  const handleMoveChapterUp = async (chapterId: string) => {
    try {
      await moveChapterUp(novel.id, chapterId);
      toast.success('章节上移成功');
    } catch (error) {
      console.error('上移章节失败:', error);
      toast.error('上移章节失败');
    }
  };

  const handleMoveChapterDown = async (chapterId: string) => {
    try {
      await moveChapterDown(novel.id, chapterId);
      toast.success('章节下移成功');
    } catch (error) {
      console.error('下移章节失败:', error);
      toast.error('下移章节失败');
    }
  };

  const handleAddChapter = async () => {
    if (!user) {
      toast.error('请先登录');
      return;
    }

    try {
      const chapterNumber = novel.chapters.length + 1;
      const defaultTitle = `第${chapterNumber}章`;
      const newChapter = await addChapter(novel.id, defaultTitle, '');
      toast.success('章节创建成功');
      handleEditChapter(newChapter.id, newChapter.title, newChapter.content);
    } catch (error) {
      console.error('创建章节失败:', error);
      toast.error('创建章节失败');
    }
  };

  const handleUploadCover = () => {
    // TODO: 实现封面上传功能
    toast.info('封面上传功能开发中...');
  };

  return (
    <V2Layout>
      <div className="space-y-6">
        {/* 页面头部 */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" onClick={handleBackToNovels} className="gap-2">
              <ArrowLeft className="w-4 h-4" />
              返回
            </Button>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <BookOpen className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">{novel.title}</h1>
                <p className="text-muted-foreground">
                  共 {novel.chapters.length} 章
                </p>
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleUploadCover} className="gap-2">
              <Upload className="w-4 h-4" />
              上传封面
            </Button>
            <Button onClick={handleAddChapter} className="gap-2">
              <Plus className="w-4 h-4" />
              新建章节
            </Button>
          </div>
        </div>

        {/* 主要内容区域 */}
        <ResizablePanelGroup direction="horizontal" className="min-h-[600px]">
          {/* 左侧：卷章节列表 */}
          <ResizablePanel defaultSize={30} minSize={25}>
            <Card className="h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5" />
                  章节目录
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <ScrollArea className="h-[500px]">
                  {novel.chapters.length === 0 ? (
                    <div className="p-6 text-center text-muted-foreground">
                      暂无章节，点击"新建章节"开始创作
                    </div>
                  ) : (
                    <div className="space-y-1 p-4">
                      {novel.chapters.map((chapter, index) => (
                        <div
                          key={chapter.id}
                          className={`group relative rounded-lg border p-3 cursor-pointer transition-colors ${
                            selectedChapterId === chapter.id
                              ? 'bg-primary/10 border-primary'
                              : editingChapterId === chapter.id
                              ? 'bg-amber-50 border-amber-300'
                              : 'hover:bg-muted/50'
                          }`}
                          onClick={() => handleSelectChapter(chapter.id)}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex-1 min-w-0">
                              <h4 className="font-medium text-sm truncate">
                                {chapter.title}
                              </h4>
                              <p className="text-xs text-muted-foreground">
                                {chapter.content.length} 字
                              </p>
                            </div>
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleEditChapter(chapter.id, chapter.title, chapter.content);
                                }}
                              >
                                <Edit3 className="w-3 h-3" />
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleMoveChapterUp(chapter.id);
                                }}
                                disabled={index === 0}
                              >
                                <ChevronUp className="w-3 h-3" />
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleMoveChapterDown(chapter.id);
                                }}
                                disabled={index === novel.chapters.length - 1}
                              >
                                <ChevronDown className="w-3 h-3" />
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteChapter(chapter.id);
                                }}
                              >
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            </div>
                          </div>
                          {editingChapterId === chapter.id && (
                            <Badge variant="secondary" className="mt-2">
                              编辑中
                            </Badge>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </ScrollArea>
              </CardContent>
            </Card>
          </ResizablePanel>

          <ResizableHandle />

          {/* 右侧：码字地带 */}
          <ResizablePanel defaultSize={70}>
            <Card className="h-full">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Edit3 className="w-5 h-5" />
                    码字地带
                  </CardTitle>
                  {editingChapterId && (
                    <div className="flex gap-2">
                      <Button onClick={handleSaveEdit} className="gap-2">
                        <Save className="w-4 h-4" />
                        保存
                      </Button>
                      <Button variant="outline" onClick={handleCancelEdit} className="gap-2">
                        <X className="w-4 h-4" />
                        取消
                      </Button>
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {editingChapterId ? (
                  <>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">章节标题</label>
                      <Input
                        value={editingTitle}
                        onChange={(e) => setEditingTitle(e.target.value)}
                        placeholder="请输入章节标题"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">章节内容</label>
                      <Textarea
                        value={editingContent}
                        onChange={(e) => setEditingContent(e.target.value)}
                        placeholder="在这里开始您的创作..."
                        className="min-h-[400px] resize-none"
                      />
                    </div>
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      <span>字数统计: {editingContent.length}</span>
                      <span>正在编辑: {editingTitle || '未命名章节'}</span>
                    </div>
                  </>
                ) : selectedChapter ? (
                  <>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-semibold">{selectedChapter.title}</h3>
                        <Button
                          onClick={() => handleEditChapter(selectedChapter.id, selectedChapter.title, selectedChapter.content)}
                          className="gap-2"
                        >
                          <Edit3 className="w-4 h-4" />
                          编辑
                        </Button>
                      </div>
                      <Separator />
                      <ScrollArea className="h-[400px]">
                        <div className="prose prose-sm max-w-none">
                          {selectedChapter.content ? (
                            <div className="whitespace-pre-wrap text-sm leading-relaxed">
                              {selectedChapter.content}
                            </div>
                          ) : (
                            <div className="text-muted-foreground text-center py-8">
                              该章节暂无内容，点击编辑开始创作
                            </div>
                          )}
                        </div>
                      </ScrollArea>
                    </div>
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      <span>字数统计: {selectedChapter.content.length}</span>
                      <span>最后编辑: {new Date(selectedChapter.updatedAt).toLocaleString()}</span>
                    </div>
                  </>
                ) : (
                  <div className="flex items-center justify-center h-[400px] text-muted-foreground">
                    <div className="text-center">
                      <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>选择左侧章节开始阅读或编辑</p>
                      <p className="text-sm mt-2">或点击"新建章节"开始创作</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
    </V2Layout>
  );
};

export default NovelDetail;