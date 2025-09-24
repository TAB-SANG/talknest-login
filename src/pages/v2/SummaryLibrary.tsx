import React, { useState } from 'react';
import { V2Layout } from '@/components/v2/layout/V2Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BookmarkMinus, Plus, Sparkles, Settings, FileText, ChevronLeft, ChevronRight, Upload } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import UniversalGenerationDialog from '@/components/common/UniversalGenerationDialog';
import { SummaryImportDialog } from '@/components/v2/novel/SummaryImportDialog';
import { SummaryService, SummaryFile, OriginalFileService, OriginalFile } from '@/services/SummaryService';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from 'sonner';

const SummaryLibrary = () => {
  const { user } = useAuth();
  const [showOriginalPanel, setShowOriginalPanel] = useState(true);
  const [showSummaryPanel, setShowSummaryPanel] = useState(true);
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [originalFiles, setOriginalFiles] = useState<OriginalFile[]>([]);
  const [summaryFiles, setSummaryFiles] = useState<SummaryFile[]>([]);
  const [selectedOriginalFile, setSelectedOriginalFile] = useState<OriginalFile | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isGenerateDialogOpen, setIsGenerateDialogOpen] = useState(false);
  const [generatedContent, setGeneratedContent] = useState('');

  // 加载文件
  const loadOriginalFiles = () => {
    const files = OriginalFileService.getAllFiles();
    setOriginalFiles(files);
  };

  const loadSummaryFiles = () => {
    const files = SummaryService.getAllFiles();
    setSummaryFiles(files);
  };

  // 生成摘要处理
  const handleGenerateFromOriginal = (originalFile: OriginalFile) => {
    setSelectedOriginalFile(originalFile);
    setIsGenerateDialogOpen(true);
  };

  // AI生成处理
  const handleGenerate = async (prompt: string) => {
    if (!selectedOriginalFile) return;
    
    setIsGenerating(true);
    try {
      // 模拟AI生成
      await new Promise(resolve => setTimeout(resolve, 2000));
      setGeneratedContent(`基于原文件"${selectedOriginalFile.name}"生成的摘要内容...`);
    } catch (error) {
      toast.error('生成失败');
    } finally {
      setIsGenerating(false);
    }
  };

  // 保存生成的摘要
  const handleSaveContent = async (title: string, content: string) => {
    try {
      const savedFile = SummaryService.saveFile(title, content);
      if (savedFile) {
        loadSummaryFiles();
        toast.success('摘要保存成功');
        setIsGenerateDialogOpen(false);
        setGeneratedContent('');
        setSelectedOriginalFile(null);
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
      const title = `导入原文_${new Date().toLocaleDateString()}`;
      const savedFile = OriginalFileService.saveFile(title, content, sourceNote);
      if (savedFile) {
        loadOriginalFiles();
        toast.success('导入成功');
      }
    } catch (error) {
      toast.error('导入失败');
    }
  };

  // 删除原文件
  const handleDeleteOriginalFile = (id: string) => {
    if (confirm('确定要删除这个原文件吗？')) {
      const success = OriginalFileService.deleteFile(id);
      if (success) {
        loadOriginalFiles();
        toast.success('删除成功');
      } else {
        toast.error('删除失败');
      }
    }
  };

  // 删除摘要文件
  const handleDeleteSummaryFile = (id: string) => {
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
    loadOriginalFiles();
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
            onClick={() => setShowOriginalPanel(!showOriginalPanel)}
            className="gap-2"
          >
            {showOriginalPanel ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            {showOriginalPanel ? '隐藏' : '显示'}原文面板
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowSummaryPanel(!showSummaryPanel)}
            className="gap-2"
          >
            {showSummaryPanel ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            {showSummaryPanel ? '隐藏' : '显示'}摘要面板
          </Button>
        </div>

        {/* 二栏布局 */}
        <div className="flex gap-6 h-[calc(100vh-250px)]">
          {/* 左栏：原文件管理 */}
          {showOriginalPanel && (
            <div className={`${showSummaryPanel ? 'w-1/2' : 'w-full'} transition-all duration-300`}>
              <Card className="h-full">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FileText className="w-5 h-5 text-primary" />
                      原文件（摘要）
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
                    {originalFiles.length === 0 ? (
                      <div className="text-center py-8 space-y-4">
                        <div className="p-4 bg-muted rounded-full w-fit mx-auto">
                          <FileText className="w-8 h-8 text-muted-foreground" />
                        </div>
                        <div>
                          <h3 className="font-medium mb-2">暂无原文件</h3>
                          <p className="text-sm text-muted-foreground mb-4">
                            导入文件来开始生成摘要
                          </p>
                          <Button 
                            onClick={() => setImportDialogOpen(true)}
                            variant="outline"
                            className="gap-2"
                          >
                            <Upload className="w-4 h-4" />
                            导入文件
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {originalFiles.map((file) => (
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
                                <p className="text-xs text-muted-foreground mb-2">
                                  {file.sourceNote}
                                </p>
                                <p className="text-xs text-muted-foreground line-clamp-2">
                                  {file.content.substring(0, 100)}...
                                </p>
                              </div>
                              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleGenerateFromOriginal(file)}
                                  className="gap-1"
                                >
                                  <Sparkles className="w-3 h-3" />
                                  生成摘要
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleDeleteOriginalFile(file.id)}
                                >
                                  删除
                                </Button>
                              </div>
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
          {showSummaryPanel && (
            <div className={`${showOriginalPanel ? 'w-1/2' : 'w-full'} transition-all duration-300`}>
              <Card className="h-full">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <BookmarkMinus className="w-5 h-5 text-primary" />
                    摘要文件库
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-3">
                  <ScrollArea className="h-[calc(100vh-350px)]">
                    {summaryFiles.length === 0 ? (
                      <div className="text-center py-8 space-y-4">
                        <div className="p-4 bg-muted rounded-full w-fit mx-auto">
                          <BookmarkMinus className="w-8 h-8 text-muted-foreground" />
                        </div>
                        <div>
                          <h3 className="font-medium mb-2">暂无摘要文件</h3>
                          <p className="text-sm text-muted-foreground">
                            选择左侧原文件生成摘要
                          </p>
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
                                <p className="text-xs text-muted-foreground line-clamp-3">
                                  {file.content.substring(0, 150)}...
                                </p>
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDeleteSummaryFile(file.id)}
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

          {/* 当两个面板都隐藏时的提示 */}
          {!showOriginalPanel && !showSummaryPanel && (
            <div className="w-full flex items-center justify-center">
              <div className="text-center space-y-4">
                <div className="p-4 bg-muted rounded-full w-fit mx-auto">
                  <BookmarkMinus className="w-8 h-8 text-muted-foreground" />
                </div>
                <div>
                  <h3 className="font-medium mb-2">请选择要显示的面板</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    使用上方按钮显示原文面板或摘要面板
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