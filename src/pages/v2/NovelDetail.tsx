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
  X,
  FileText,
  RotateCcw,
  Copy,
  Wand2,
  Settings,
  Eye,
  Download,
  Share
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
      // 保存后切换到查看模式
      setSelectedChapterId(editingChapterId);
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
      // 自动进入编辑模式
      setEditingChapterId(newChapter.id);
      setEditingTitle(newChapter.title);
      setEditingContent(newChapter.content);
      setSelectedChapterId(null);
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
        {/* 顶部工具栏 */}
        <div className="flex items-center justify-between p-4 bg-background border rounded-lg">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={handleBackToNovels}>
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <span className="text-sm font-medium">{novel.title}</span>
            <Button variant="ghost" size="sm">
              <FileText className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm">
              <RotateCcw className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm">
              <Copy className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm">
              <Wand2 className="w-4 h-4" />
            </Button>
          </div>
          
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm">
              <Settings className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm">
              <Eye className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm">
              <Download className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm">
              <Share className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm">
              <Settings className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm">
              <Settings className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* 主要内容区域 */}
        <ResizablePanelGroup direction="horizontal" className="min-h-[600px]">
          {/* 左侧：章节列表 */}
          <ResizablePanel defaultSize={25} minSize={20}>
            <div className="h-full bg-background border rounded-lg overflow-hidden">
              <div className="p-3 border-b bg-muted/30">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">大纲目录</span>
                  <Button size="sm" variant="ghost" onClick={handleAddChapter}>
                    <Plus className="w-3 h-3" />
                  </Button>
                </div>
              </div>
              <ScrollArea className="h-[500px] p-2">
                {novel.chapters.length === 0 ? (
                  <div className="p-4 text-center text-muted-foreground text-sm">
                    暂无章节
                  </div>
                ) : (
                  <div className="space-y-1">
                    {novel.chapters.map((chapter, index) => (
                      <div
                        key={chapter.id}
                        className={`group relative rounded p-2 cursor-pointer transition-colors text-sm ${
                          selectedChapterId === chapter.id
                            ? 'bg-primary text-primary-foreground'
                            : editingChapterId === chapter.id
                            ? 'bg-amber-100 text-amber-900'
                            : 'hover:bg-muted'
                        }`}
                        onClick={() => handleSelectChapter(chapter.id)}
                      >
                        <div className="flex items-center justify-between">
                          <span className="truncate">{chapter.title}</span>
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-6 w-6 p-0"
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
                              className="h-6 w-6 p-0"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteChapter(chapter.id);
                              }}
                            >
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </ScrollArea>
            </div>
          </ResizablePanel>

          <ResizableHandle />

          {/* 右侧：编辑区域 */}
          <ResizablePanel defaultSize={75}>
            <div className="h-full bg-background border rounded-lg overflow-hidden">
              <div className="p-3 border-b bg-muted/30">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">
                    {editingChapterId ? '编辑章节' : selectedChapter ? selectedChapter.title : '第1章'}
                  </span>
                  {editingChapterId && (
                    <div className="flex gap-2">
                      <Button size="sm" onClick={handleSaveEdit}>
                        <Save className="w-3 h-3 mr-1" />
                        保存
                      </Button>
                      <Button size="sm" variant="ghost" onClick={handleCancelEdit}>
                        <X className="w-3 h-3" />
                      </Button>
                    </div>
                  )}
                </div>
              </div>
              <div className="p-4 h-full">
                {editingChapterId ? (
                  <div className="space-y-4 h-[calc(100vh-200px)]">
                    <Input
                      value={editingTitle}
                      onChange={(e) => setEditingTitle(e.target.value)}
                      placeholder="请输入章节标题"
                      className="text-lg font-medium"
                    />
                    <Textarea
                      value={editingContent}
                      onChange={(e) => setEditingContent(e.target.value)}
                      placeholder="请输入正文"
                      className="flex-1 resize-none border-0 focus-visible:ring-0 p-0 text-base leading-relaxed"
                      style={{ minHeight: 'calc(100vh - 300px)' }}
                    />
                  </div>
                ) : selectedChapter ? (
                  <div className="space-y-4 h-[calc(100vh-200px)]">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold">{selectedChapter.title}</h3>
                      <Button
                        size="sm"
                        onClick={() => handleEditChapter(selectedChapter.id, selectedChapter.title, selectedChapter.content)}
                      >
                        <Edit3 className="w-3 h-3 mr-1" />
                        编辑
                      </Button>
                    </div>
                    <ScrollArea className="h-full">
                      <div className="text-base leading-relaxed">
                        {selectedChapter.content ? (
                          <div className="whitespace-pre-wrap">
                            {selectedChapter.content}
                          </div>
                        ) : (
                          <div className="text-muted-foreground text-center py-20">
                            该章节暂无内容，点击编辑开始创作
                          </div>
                        )}
                      </div>
                    </ScrollArea>
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-[calc(100vh-200px)] text-muted-foreground">
                    <div className="text-center">
                      <p className="text-lg mb-2">请输入正文</p>
                      <p className="text-sm">
                        {novel.chapters.length === 0 
                          ? '点击左上角"+"按钮新建第一个章节开始创作' 
                          : '选择左侧章节开始编辑，或新建章节开始创作'
                        }
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
    </V2Layout>
  );
};

export default NovelDetail;