import React, { useState } from 'react';
import { V2Layout } from '@/components/v2/layout/V2Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Copy, Plus, ChevronLeft, ChevronRight, ChevronDown, ChevronUp, BookOpen, FileText, Sparkles, Upload, Trash2, FolderOpen, Info } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/hooks/useAuth';
import { Alert, AlertDescription } from '@/components/ui/alert';
import UniversalGenerationDialog from '@/components/common/UniversalGenerationDialog';

interface NovelChapter {
  id: string;
  title: string;
  content: string;
  wordCount: number;
}

interface Novel {
  id: string;
  title: string;
  chapters: NovelChapter[];
  collapsed: boolean;
}

interface ImitationFile {
  id: string;
  title: string;
  content: string;
  sourceNote: string;
  createdAt: Date;
}

const ImitationLibrary = () => {
  const { user } = useAuth();
  const [sourceNovels, setSourceNovels] = useState<Novel[]>([]);
  const [imitationFiles, setImitationFiles] = useState<ImitationFile[]>([]);
  const [showSourcePanel, setShowSourcePanel] = useState(true);
  const [showImitationPanel, setShowImitationPanel] = useState(true);
  const [selectedChapters, setSelectedChapters] = useState<{novelId: string, chapterIds: string[]}[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isGenerateDialogOpen, setIsGenerateDialogOpen] = useState(false);
  const [generatedContent, setGeneratedContent] = useState('');

  // 切换小说折叠状态
  const toggleNovelCollapse = (novelId: string) => {
    setSourceNovels(prev => prev.map(novel => 
      novel.id === novelId ? { ...novel, collapsed: !novel.collapsed } : novel
    ));
  };

  // 添加小说
  const addNovel = () => {
    const title = prompt('请输入小说名称:');
    if (!title) return;
    
    const newNovel: Novel = {
      id: Date.now().toString(),
      title,
      chapters: [],
      collapsed: false
    };
    setSourceNovels(prev => [...prev, newNovel]);
  };

  // 为小说添加章节
  const addChapterToNovel = (novelId: string) => {
    const title = prompt('请输入章节标题:');
    if (!title) return;
    
    const content = prompt('请输入章节内容(建议3000字以下):') || '';
    const wordCount = content.length;
    
    const newChapter: NovelChapter = {
      id: Date.now().toString(),
      title,
      content,
      wordCount
    };

    setSourceNovels(prev => prev.map(novel => 
      novel.id === novelId 
        ? { ...novel, chapters: [...novel.chapters, newChapter] }
        : novel
    ));
  };

  // 删除小说
  const deleteNovel = (novelId: string) => {
    if (confirm('确定要删除这部小说吗？')) {
      setSourceNovels(prev => prev.filter(novel => novel.id !== novelId));
      setSelectedChapters(prev => prev.filter(item => item.novelId !== novelId));
    }
  };

  // 删除章节
  const deleteChapter = (novelId: string, chapterId: string) => {
    if (confirm('确定要删除这个章节吗？')) {
      setSourceNovels(prev => prev.map(novel => 
        novel.id === novelId 
          ? { ...novel, chapters: novel.chapters.filter(ch => ch.id !== chapterId) }
          : novel
      ));
      // 同时从选择的章节中移除
      setSelectedChapters(prev => prev.map(item => 
        item.novelId === novelId 
          ? { ...item, chapterIds: item.chapterIds.filter(id => id !== chapterId) }
          : item
      ));
    }
  };

  // 切换章节选择
  const toggleChapterSelection = (novelId: string, chapterId: string) => {
    setSelectedChapters(prev => {
      const existingNovel = prev.find(item => item.novelId === novelId);
      if (existingNovel) {
        const isSelected = existingNovel.chapterIds.includes(chapterId);
        if (isSelected) {
          return prev.map(item => 
            item.novelId === novelId 
              ? { ...item, chapterIds: item.chapterIds.filter(id => id !== chapterId) }
              : item
          );
        } else {
          return prev.map(item => 
            item.novelId === novelId 
              ? { ...item, chapterIds: [...item.chapterIds, chapterId] }
              : item
          );
        }
      } else {
        return [...prev, { novelId, chapterIds: [chapterId] }];
      }
    });
  };

  // 检查章节是否被选中
  const isChapterSelected = (novelId: string, chapterId: string) => {
    const novel = selectedChapters.find(item => item.novelId === novelId);
    return novel?.chapterIds.includes(chapterId) || false;
  };

  // 生成仿写
  const generateImitation = async () => {
    const totalSelected = selectedChapters.reduce((sum, novel) => sum + novel.chapterIds.length, 0);
    if (totalSelected === 0) {
      alert('请先选择要仿写的章节');
      return;
    }
    if (totalSelected > 30) {
      alert('最多只能选择30个章节');
      return;
    }

    setIsGenerating(true);
    
    // 构建源素材注释
    const sourceNote = selectedChapters.map(item => {
      const novel = sourceNovels.find(n => n.id === item.novelId);
      if (!novel) return '';
      
      const chapterNumbers = item.chapterIds.map(chId => {
        const chapterIndex = novel.chapters.findIndex(ch => ch.id === chId);
        return chapterIndex + 1;
      }).sort((a, b) => a - b);
      
      const rangeText = chapterNumbers.length > 1 
        ? `${chapterNumbers[0]}-${chapterNumbers[chapterNumbers.length - 1]}章`
        : `${chapterNumbers[0]}章`;
      
      return `小说${novel.title}${rangeText}`;
    }).filter(Boolean).join('+');

    try {
      // 模拟AI生成
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      const newImitation: ImitationFile = {
        id: Date.now().toString(),
        title: `仿写作品_${new Date().toLocaleDateString()}`,
        content: '这里是AI生成的仿写内容...',
        sourceNote: `元素材：${sourceNote}`,
        createdAt: new Date()
      };
      
      setImitationFiles(prev => [...prev, newImitation]);
      alert('仿写生成成功！');
    } catch (error) {
      alert('生成失败，请重试');
    } finally {
      setIsGenerating(false);
    }
  };

  const getTotalSelectedChapters = () => {
    return selectedChapters.reduce((sum, novel) => sum + novel.chapterIds.length, 0);
  };

  const getTotalNovels = () => {
    return selectedChapters.filter(item => item.chapterIds.length > 0).length;
  };

  return (
    <V2Layout>
      <div className="space-y-6">
        {/* 页面标题 */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-teal-500 to-cyan-500 rounded-lg text-white">
              <Copy className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">仿写库</h1>
              <p className="text-muted-foreground">上传2-4部小说的章节，AI糅合生成仿写作品</p>
            </div>
          </div>
          {user && (
            <div className="text-sm text-muted-foreground">
              用户: {user.email}
            </div>
          )}
        </div>

        {/* 使用提示 */}
        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription>
            每章建议3000字以下效果最佳。最多选择30个章节，AI将糅合成20个新章节。
          </AlertDescription>
        </Alert>

        {/* 控制按钮 */}
        <div className="flex items-center gap-2 mb-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowSourcePanel(!showSourcePanel)}
            className="gap-2"
          >
            {showSourcePanel ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            {showSourcePanel ? '隐藏' : '显示'}元素材面板
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowImitationPanel(!showImitationPanel)}
            className="gap-2"
          >
            {showImitationPanel ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            {showImitationPanel ? '隐藏' : '显示'}仿写面板
          </Button>
          {getTotalSelectedChapters() > 0 && (
            <Badge variant="secondary" className="ml-auto">
              已选择 {getTotalSelectedChapters()}/30 章节 ({getTotalNovels()}/4 小说)
            </Badge>
          )}
          <Button 
            size="sm" 
            onClick={() => setIsGenerateDialogOpen(true)}
            disabled={isGenerating}
            className="gap-2"
          >
            <Sparkles className="w-4 h-4" />
            {isGenerating ? '生成中...' : 'AI生成仿写'}
          </Button>
        </div>

        {/* 二栏布局 */}
        <div className="flex gap-6 h-[calc(100vh-300px)]">
          {/* 左栏：元素材管理 */}
          {showSourcePanel && (
            <div className={`${showImitationPanel ? 'w-1/2' : 'w-full'} transition-all duration-300`}>
              <Card className="h-full">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <BookOpen className="w-5 h-5 text-primary" />
                      元素材 (小说章节)
                    </div>
                    <Button size="sm" onClick={addNovel} className="gap-1">
                      <Plus className="w-4 h-4" />
                      添加小说
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-3">
                  <ScrollArea className="h-[calc(100vh-400px)]">
                    {sourceNovels.length === 0 ? (
                      <div className="text-center py-8 space-y-4">
                        <div className="p-4 bg-muted rounded-full w-fit mx-auto">
                          <BookOpen className="w-8 h-8 text-muted-foreground" />
                        </div>
                        <div>
                          <h3 className="font-medium mb-2">暂无元素材</h3>
                          <p className="text-sm text-muted-foreground mb-4">
                            添加2-4部小说的章节作为仿写素材
                          </p>
                          <Button onClick={addNovel} className="gap-2">
                            <Plus className="w-4 h-4" />
                            添加小说
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {sourceNovels.map((novel) => (
                          <div key={novel.id} className="border rounded-lg p-3">
                            {/* 小说标题行 */}
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-2 flex-1">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => toggleNovelCollapse(novel.id)}
                                  className="p-1 h-6 w-6"
                                >
                                  {novel.collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                                </Button>
                                <FolderOpen className="w-4 h-4 text-primary" />
                                <span className="font-medium text-sm">{novel.title}</span>
                                <Badge variant="outline" className="text-xs">
                                  {novel.chapters.length} 章节
                                </Badge>
                              </div>
                              <div className="flex gap-1">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => addChapterToNovel(novel.id)}
                                  className="h-7 px-2 text-xs"
                                >
                                  <Plus className="w-3 h-3" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => deleteNovel(novel.id)}
                                  className="h-7 px-2 text-xs text-destructive"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </Button>
                              </div>
                            </div>
                            
                            {/* 章节列表 */}
                            {!novel.collapsed && (
                              <div className="space-y-1 ml-6">
                                {novel.chapters.length === 0 ? (
                                  <div className="text-center py-4">
                                    <p className="text-sm text-muted-foreground mb-2">暂无章节</p>
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => addChapterToNovel(novel.id)}
                                      className="gap-1 text-xs"
                                    >
                                      <Plus className="w-3 h-3" />
                                      添加章节
                                    </Button>
                                  </div>
                                ) : (
                                  novel.chapters.map((chapter, index) => (
                                    <div
                                      key={chapter.id}
                                      className={`flex items-center justify-between p-2 rounded border-l-2 transition-colors cursor-pointer ${
                                        isChapterSelected(novel.id, chapter.id)
                                          ? 'border-l-primary bg-primary/5'
                                          : 'border-l-muted hover:bg-muted/50'
                                      }`}
                                      onClick={() => toggleChapterSelection(novel.id, chapter.id)}
                                    >
                                      <div className="flex-1">
                                        <div className="flex items-center gap-2">
                                          <span className="text-xs text-muted-foreground">第{index + 1}章</span>
                                          <span className="text-sm font-medium">{chapter.title}</span>
                                          <Badge 
                                            variant={chapter.wordCount > 3000 ? "destructive" : "secondary"}
                                            className="text-xs"
                                          >
                                            {chapter.wordCount}字
                                          </Badge>
                                        </div>
                                        {chapter.wordCount > 3000 && (
                                          <p className="text-xs text-destructive mt-1">建议控制在3000字以下</p>
                                        )}
                                      </div>
                                      <Button
                                        size="sm"
                                        variant="ghost"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          deleteChapter(novel.id, chapter.id);
                                        }}
                                        className="h-6 w-6 p-0 text-destructive hover:text-destructive"
                                      >
                                        <Trash2 className="w-3 h-3" />
                                      </Button>
                                    </div>
                                  ))
                                )}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </ScrollArea>
                </CardContent>
              </Card>
            </div>
          )}

          {/* 右栏：仿写文件 */}
          {showImitationPanel && (
            <div className={`${showSourcePanel ? 'w-1/2' : 'w-full'} transition-all duration-300`}>
              <Card className="h-full">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FileText className="w-5 h-5 text-primary" />
                      仿写文件库
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-3">
                  <ScrollArea className="h-[calc(100vh-400px)]">
                    {imitationFiles.length === 0 ? (
                      <div className="text-center py-8 space-y-4">
                        <div className="p-4 bg-muted rounded-full w-fit mx-auto">
                          <Copy className="w-8 h-8 text-muted-foreground" />
                        </div>
                        <div>
                          <h3 className="font-medium mb-2">暂无仿写文件</h3>
                          <p className="text-sm text-muted-foreground mb-4">
                            选择元素材章节后，AI将生成仿写文件
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {imitationFiles.map((file) => (
                          <div
                            key={file.id}
                            className="p-3 border rounded-lg hover:bg-muted/50 transition-colors"
                          >
                            <div className="font-medium text-sm mb-1">
                              {file.title}
                            </div>
                            <div className="text-xs text-muted-foreground mb-2">
                              {file.sourceNote}
                            </div>
                            <p className="text-xs text-muted-foreground">
                              {file.createdAt.toLocaleDateString('zh-CN')}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </ScrollArea>
                </CardContent>
              </Card>
            </div>
          )}

          {/* 当两个面板都隐藏时的提示 */}
          {!showSourcePanel && !showImitationPanel && (
            <div className="w-full flex items-center justify-center">
              <div className="text-center space-y-4">
                <div className="p-4 bg-muted rounded-full w-fit mx-auto">
                  <Copy className="w-8 h-8 text-muted-foreground" />
                </div>
                <div>
                  <h3 className="font-medium mb-2">请选择要显示的面板</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    使用上方按钮显示元素材面板或仿写面板
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* AI生成对话框 */}
        <UniversalGenerationDialog
          isOpen={isGenerateDialogOpen}
          isGenerating={isGenerating}
          generatedContent={generatedContent}
          onGenerate={async (prompt, contexts) => {
            setIsGenerating(true);
            try {
              // 模拟AI生成
              await new Promise(resolve => setTimeout(resolve, 3000));
              setGeneratedContent('这里是AI生成的仿写内容...');
            } finally {
              setIsGenerating(false);
            }
          }}
          onClose={() => {
            setIsGenerateDialogOpen(false);
            setGeneratedContent('');
          }}
          onSaveContent={async (title, content) => {
            const newImitation: ImitationFile = {
              id: Date.now().toString(),
              title,
              content,
              sourceNote: '基于AI生成',
              createdAt: new Date()
            };
            setImitationFiles(prev => [...prev, newImitation]);
            setIsGenerateDialogOpen(false);
            setGeneratedContent('');
            return true;
          }}
          libraryType="imitation"
          availableContextTypes={['novel', 'outline', 'detailed', 'chapter', 'material', 'summary', 'imitation']}
        />
      </div>
    </V2Layout>
  );
};

export default ImitationLibrary;