import React, { useState } from 'react';
import { V2Layout } from '@/components/v2/layout/V2Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BookmarkMinus, Plus, Sparkles, Settings, FileText, ChevronLeft, ChevronRight, Upload } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import UniversalGenerationDialog from '@/components/common/UniversalGenerationDialog';
import { SummaryImportDialog } from '@/components/v2/novel/SummaryImportDialog';
import { SummaryService, SummaryFile } from '@/services/SummaryService';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from 'sonner';

const SummaryLibrary = () => {
  const { user } = useAuth();
  const [showFilesPanel, setShowFilesPanel] = useState(true);
  const [showSummariesPanel, setShowSummariesPanel] = useState(true);
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [summaryFiles, setSummaryFiles] = useState<SummaryFile[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isGenerateDialogOpen, setIsGenerateDialogOpen] = useState(false);
  const [generatedContent, setGeneratedContent] = useState('');

  // 加载摘要文件
  const loadSummaryFiles = () => {
    const files = SummaryService.getAllFiles();
    setSummaryFiles(files);
  };

  // 生成摘要处理
  const handleGenerateOutline = () => {
    setIsGenerateDialogOpen(true);
  };

  // AI生成处理
  const handleGenerate = async (prompt: string, contexts?: { id: string; type: string; name: string; content?: string }[]) => {
    setIsGenerating(true);
    try {
      // 提取小说和章节信息
      let novelInfo = '';
      let chapterInfo: string[] = [];
      
      if (contexts && contexts.length > 0) {
        const novelContexts = contexts.filter(ctx => ctx.type === 'novel');
        const chapterContexts = contexts.filter(ctx => ctx.type === 'chapter');
        
        if (novelContexts.length > 0) {
          const novel = novelContexts[0];
          novelInfo = novel.name;
        }
        
        if (chapterContexts.length > 0) {
          chapterInfo = chapterContexts.map(chapter => chapter.name);
        }
      }

      // 暂时使用模拟生成，可以后续替换为真实的AI调用
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // 生成摘要标题
      let generatedTitle = '摘要';
      if (novelInfo && chapterInfo.length > 0) {
        const chapterNumbers = chapterInfo.map(name => {
          const match = name.match(/第(\d+)章|第(\d+)话|(\d+)/);
          return match ? (match[1] || match[2] || match[3]) : name;
        });
        if (chapterNumbers.length === 1) {
          generatedTitle = `《${novelInfo}》第${chapterNumbers[0]}章摘要`;
        } else if (chapterNumbers.length > 1) {
          const firstChapter = Math.min(...chapterNumbers.map(n => parseInt(n)).filter(n => !isNaN(n)));
          const lastChapter = Math.max(...chapterNumbers.map(n => parseInt(n)).filter(n => !isNaN(n)));
          generatedTitle = `《${novelInfo}》第${firstChapter}-第${lastChapter}章摘要`;
        }
      } else if (novelInfo) {
        generatedTitle = `《${novelInfo}》摘要`;
      }
      
      // 生成带标题的内容
      let generatedContentWithTitle = `# ${generatedTitle}\n\n`;
      if (novelInfo || chapterInfo.length > 0) {
        generatedContentWithTitle += '## 摘要信息\n';
        if (novelInfo) {
          generatedContentWithTitle += `- **小说名称：** ${novelInfo}\n`;
        }
        if (chapterInfo.length > 0) {
          const chapterNumbers = chapterInfo.map(name => {
            const match = name.match(/第(\d+)章|第(\d+)话|(\d+)/);
            return match ? (match[1] || match[2] || match[3]) : name;
          });
          if (chapterNumbers.length === 1) {
            generatedContentWithTitle += `- **本次生成为：** ${novelInfo}第${chapterNumbers[0]}章\n`;
          } else if (chapterNumbers.length > 1) {
            const firstChapter = Math.min(...chapterNumbers.map(n => parseInt(n)).filter(n => !isNaN(n)));
            const lastChapter = Math.max(...chapterNumbers.map(n => parseInt(n)).filter(n => !isNaN(n)));
            generatedContentWithTitle += `- **本次生成为：** ${novelInfo}第${firstChapter}-第${lastChapter}章\n`;
          }
        }
        generatedContentWithTitle += '\n';
      }
      
      generatedContentWithTitle += '## 内容摘要\n\n根据选择的章节内容，本摘要包含以下要点：\n\n';
      generatedContentWithTitle += '### 主要情节\n\n- 主要事件1：故事发展的关键转折点\n- 主要事件2：角色之间的重要互动\n- 主要事件3：情节推进的核心冲突\n\n';
      generatedContentWithTitle += '### 关键信息\n\n- 重要设定：世界观或背景设定的关键信息\n- 角色发展：主要角色的成长变化\n- 伏笔线索：为后续情节埋下的重要线索\n\n';
      generatedContentWithTitle += '### 章节总结\n\n';
      if (chapterInfo.length > 0) {
        generatedContentWithTitle += `本次摘要涵盖了${novelInfo || '小说'}的相关章节内容，`;
        if (chapterInfo.length === 1) {
          generatedContentWithTitle += `重点总结了第${chapterInfo[0]}的核心内容。`;
        } else {
          generatedContentWithTitle += `总结了多个章节的主要内容脉络。`;
        }
      } else {
        generatedContentWithTitle += '本摘要提供了内容的整体概览和关键要点。';
      }
      
      setGeneratedContent(generatedContentWithTitle);
    } catch (error) {
      console.error('生成失败:', error);
      toast.error('生成失败：' + error.message);
    } finally {
      setIsGenerating(false);
    }
  };

  // 保存生成的摘要
  const handleSaveContent = async (title: string, content: string) => {
    try {
      // 如果用户没有修改标题，尝试从内容中提取标题
      let finalTitle = title;
      if (title === '摘要' || !title.trim()) {
        const titleMatch = content.match(/^#\s+(.+)$/m);
        if (titleMatch) {
          finalTitle = titleMatch[1];
        }
      }
      
      const savedFile = SummaryService.saveFile(finalTitle, content);
      if (savedFile) {
        loadSummaryFiles();
        toast.success('保存成功');
        setIsGenerateDialogOpen(false);
        setGeneratedContent('');
        return true;
      }
      return false;
    } catch (error) {
      toast.error('保存失败');
      return false;
    }
  };

  // 处理导入
  const handleImport = (content: string, sourceNote: string) => {
    try {
      const title = `导入摘要_${new Date().toLocaleDateString()}`;
      const fullContent = `${content}\n\n---\n${sourceNote}`;
      const savedFile = SummaryService.saveFile(title, fullContent);
      if (savedFile) {
        loadSummaryFiles();
        toast.success('导入成功');
      }
    } catch (error) {
      toast.error('导入失败');
    }
  };

  // 删除摘要文件
  const handleDeleteFile = (id: string) => {
    if (confirm('确定要删除这个摘要文件吗？')) {
      const success = SummaryService.deleteFile(id);
      if (success) {
        loadSummaryFiles();
        toast.success('删除成功');
      } else {
        toast.error('删除失败');
      }
    }
  };

  // 初始化加载
  React.useEffect(() => {
    loadSummaryFiles();
  }, []);

  return (
    <V2Layout>
      <div className="space-y-6">
        {/* 页面标题 */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-lg text-white">
              <BookmarkMinus className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">摘要库</h1>
              <p className="text-muted-foreground">管理摘要文件，AI生成摘要，存储摘要内容</p>
            </div>
          </div>
          {user && (
            <div className="text-sm text-muted-foreground">
              用户: {user.email}
            </div>
          )}
        </div>

        {/* 控制按钮 */}
        <div className="flex items-center gap-2 mb-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowSummariesPanel(!showSummariesPanel)}
            className="gap-2"
          >
            {showSummariesPanel ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            {showSummariesPanel ? '隐藏' : '显示'}摘要面板
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowFilesPanel(!showFilesPanel)}
            className="gap-2"
          >
            {showFilesPanel ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            {showFilesPanel ? '隐藏' : '显示'}文件面板
          </Button>
          <Button 
            size="sm" 
            onClick={handleGenerateOutline}
            disabled={isGenerating}
            className="gap-2 ml-auto"
          >
            <Sparkles className="w-4 h-4" />
            {isGenerating ? '生成中...' : 'AI生成摘要'}
          </Button>
        </div>

        {/* 二栏布局 */}
        <div className="flex gap-6 h-[calc(100vh-250px)]">
          {/* 左栏：摘要文件管理 */}
          {showSummariesPanel && (
            <div className={`${showFilesPanel ? 'w-1/2' : 'w-full'} transition-all duration-300`}>
              <Card className="h-full">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FileText className="w-5 h-5 text-primary" />
                      摘要文件库
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => setImportDialogOpen(true)}
                        className="gap-1"
                      >
                        <Upload className="w-4 h-4" />
                        导入文件
                      </Button>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-3">
                  <ScrollArea className="h-[calc(100vh-350px)]">
                    {summaryFiles.length === 0 ? (
                      <div className="text-center py-8 space-y-4">
                        <div className="p-4 bg-muted rounded-full w-fit mx-auto">
                          <FileText className="w-8 h-8 text-muted-foreground" />
                        </div>
                        <div>
                          <h3 className="font-medium mb-2">暂无摘要文件</h3>
                          <p className="text-sm text-muted-foreground mb-4">
                            导入或生成摘要文件来丰富你的摘要库
                          </p>
                          <div className="flex gap-2 justify-center">
                            <Button 
                              onClick={() => setImportDialogOpen(true)}
                              variant="outline"
                              className="gap-2"
                            >
                              <Upload className="w-4 h-4" />
                              导入小说
                            </Button>
                            <Button 
                              onClick={handleGenerateOutline}
                              className="gap-2"
                            >
                              <Sparkles className="w-4 h-4" />
                              AI生成
                            </Button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {summaryFiles.map((file) => (
                          <div
                            key={file.id}
                            className="p-3 border rounded-lg hover:bg-muted/50 transition-colors group"
                          >
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="font-medium text-sm mb-1">
                                  {file.name}
                                </div>
                                <p className="text-xs text-muted-foreground mb-2">
                                  {new Date(file.createdAt).toLocaleDateString('zh-CN')}
                                </p>
                                <p className="text-xs text-muted-foreground line-clamp-2">
                                  {file.content.substring(0, 100)}...
                                </p>
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDeleteFile(file.id)}
                                className="opacity-0 group-hover:opacity-100 transition-opacity"
                              >
                                删除
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </ScrollArea>
                </CardContent>
              </Card>
            </div>
          )}

          {/* 右栏：摘要文件库 */}
          {showFilesPanel && (
            <div className={`${showSummariesPanel ? 'w-1/2' : 'w-full'} transition-all duration-300`}>
              <Card className="h-full">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <FileText className="w-5 h-5 text-primary" />
                    摘要文件库
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-3">
                  <ScrollArea className="h-[calc(100vh-350px)]">
                    {summaryFiles.length === 0 ? (
                      <div className="text-center py-8 space-y-4">
                        <div className="p-4 bg-muted rounded-full w-fit mx-auto">
                          <FileText className="w-8 h-8 text-muted-foreground" />
                        </div>
                        <div>
                          <h3 className="font-medium mb-2">暂无摘要文件</h3>
                          <p className="text-sm text-muted-foreground">
                            在左侧创建或导入摘要文件
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {summaryFiles.map((file) => (
                          <div
                            key={file.id}
                            className="p-3 border rounded-lg hover:bg-muted/50 transition-colors"
                          >
                            <div className="font-medium text-sm mb-1">
                              {file.name}
                            </div>
                            <p className="text-xs text-muted-foreground mb-2">
                              {new Date(file.createdAt).toLocaleDateString('zh-CN')}
                            </p>
                            <p className="text-xs text-muted-foreground line-clamp-3">
                              {file.content.substring(0, 150)}...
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
          {!showSummariesPanel && !showFilesPanel && (
            <div className="w-full flex items-center justify-center">
              <div className="text-center space-y-4">
                <div className="p-4 bg-muted rounded-full w-fit mx-auto">
                  <BookmarkMinus className="w-8 h-8 text-muted-foreground" />
                </div>
                <div>
                  <h3 className="font-medium mb-2">请选择要显示的面板</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    使用上方按钮显示摘要面板或文件面板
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
          onGenerate={handleGenerate}
          onClose={() => setIsGenerateDialogOpen(false)}
          onSaveContent={handleSaveContent}
          libraryType="summary"
          availableContextTypes={['novel', 'outline', 'detailed', 'chapter', 'material', 'summary', 'imitation']}
        />

        {/* 小说导入对话框 */}
        <SummaryImportDialog
          open={importDialogOpen}
          onOpenChange={setImportDialogOpen}
          onImport={handleImport}
        />
      </div>
    </V2Layout>
  );
};

export default SummaryLibrary;