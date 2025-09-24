import React, { useState } from 'react';
import { V2Layout } from '@/components/v2/layout/V2Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, Plus, Sparkles, Settings, Package, ChevronLeft, ChevronRight, Upload } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import UniversalGenerationDialog from '@/components/common/UniversalGenerationDialog';
import { MaterialImportDialog } from '@/components/v2/novel/MaterialImportDialog';
import { MaterialService, OriginalMaterialFile, MaterialFile } from '@/services/MaterialService';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from 'sonner';

const MaterialLibrary = () => {
  const { user } = useAuth();
  const [showFilesPanel, setShowFilesPanel] = useState(true);
  const [showOriginalPanel, setShowOriginalPanel] = useState(true);
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [originalFiles, setOriginalFiles] = useState<OriginalMaterialFile[]>([]);
  const [materialFiles, setMaterialFiles] = useState<MaterialFile[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isGenerateDialogOpen, setIsGenerateDialogOpen] = useState(false);
  const [generatedContent, setGeneratedContent] = useState('');

  // 加载原文件
  const loadOriginalFiles = () => {
    const files = MaterialService.getAllOriginalFiles();
    setOriginalFiles(files);
  };

  // 加载素材文件
  const loadMaterialFiles = () => {
    const files = MaterialService.getAllFiles();
    setMaterialFiles(files);
  };

  // 生成素材处理
  const handleGenerateOutline = () => {
    setIsGenerateDialogOpen(true);
  };

  // AI生成处理
  const handleGenerate = async (prompt: string) => {
    setIsGenerating(true);
    try {
      // 模拟AI生成
      await new Promise(resolve => setTimeout(resolve, 2000));
      setGeneratedContent('这里是AI生成的素材内容...');
    } catch (error) {
      toast.error('生成失败');
    } finally {
      setIsGenerating(false);
    }
  };

  // 保存生成的素材
  const handleSaveContent = async (title: string, content: string) => {
    try {
      const savedFile = MaterialService.saveFile(title, content);
      if (savedFile) {
        loadMaterialFiles();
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
  const handleImport = (files: { name: string; content: string; chapterName: string }[]) => {
    try {
      files.forEach(file => {
        MaterialService.saveOriginalFile(file.name, file.content, file.chapterName);
      });
      loadOriginalFiles();
      toast.success('导入成功');
    } catch (error) {
      toast.error('导入失败');
    }
  };

  // 删除原文件
  const handleDeleteOriginalFile = (id: string) => {
    if (confirm('确定要删除这个原文件吗？')) {
      const success = MaterialService.deleteOriginalFile(id);
      if (success) {
        loadOriginalFiles();
        toast.success('删除成功');
      } else {
        toast.error('删除失败');
      }
    }
  };

  // 删除素材文件
  const handleDeleteMaterialFile = (id: string) => {
    if (confirm('确定要删除这个素材文件吗？')) {
      const success = MaterialService.deleteFile(id);
      if (success) {
        loadMaterialFiles();
        toast.success('删除成功');
      } else {
        toast.error('删除失败');
      }
    }
  };

  // 初始化加载
  React.useEffect(() => {
    loadOriginalFiles();
    loadMaterialFiles();
  }, []);

  return (
    <V2Layout>
      <div className="space-y-6">
        {/* 页面标题 */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-orange-500 to-red-500 rounded-lg text-white">
              <Package className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">素材库</h1>
              <p className="text-muted-foreground">管理写作素材文件，AI生成素材，存储素材内容</p>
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
            {showOriginalPanel ? '隐藏' : '显示'}原文件面板
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowFilesPanel(!showFilesPanel)}
            className="gap-2"
          >
            {showFilesPanel ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            {showFilesPanel ? '隐藏' : '显示'}素材文件面板
          </Button>
          <Button 
            size="sm" 
            onClick={handleGenerateOutline}
            disabled={isGenerating}
            className="gap-2 ml-auto"
          >
            <Sparkles className="w-4 h-4" />
            {isGenerating ? '生成中...' : 'AI生成素材'}
          </Button>
        </div>

        {/* 二栏布局 */}
        <div className="flex gap-6 h-[calc(100vh-250px)]">
          {/* 左栏：原文件（素材） */}
          {showOriginalPanel && (
            <div className={`${showFilesPanel ? 'w-1/2' : 'w-full'} transition-all duration-300`}>
              <Card className="h-full">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FileText className="w-5 h-5 text-primary" />
                      原文件（素材）
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => setImportDialogOpen(true)}
                        className="gap-1"
                      >
                        <Upload className="w-4 h-4" />
                        导入TXT文件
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
                            导入TXT文件作为素材原文件
                          </p>
                          <div className="flex gap-2 justify-center">
                            <Button 
                              onClick={() => setImportDialogOpen(true)}
                              variant="outline"
                              className="gap-2"
                            >
                              <Upload className="w-4 h-4" />
                              导入TXT文件
                            </Button>
                            <Button 
                              onClick={handleGenerateOutline}
                              className="gap-2"
                            >
                              <Sparkles className="w-4 h-4" />
                              AI生成素材
                            </Button>
                          </div>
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
                                  {file.chapterName}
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
                                onClick={() => handleDeleteOriginalFile(file.id)}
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

          {/* 右栏：素材文件库 */}
          {showFilesPanel && (
            <div className={`${showOriginalPanel ? 'w-1/2' : 'w-full'} transition-all duration-300`}>
              <Card className="h-full">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Package className="w-5 h-5 text-primary" />
                    素材文件库
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-3">
                  <ScrollArea className="h-[calc(100vh-350px)]">
                    {materialFiles.length === 0 ? (
                      <div className="text-center py-8 space-y-4">
                        <div className="p-4 bg-muted rounded-full w-fit mx-auto">
                          <Package className="w-8 h-8 text-muted-foreground" />
                        </div>
                        <div>
                          <h3 className="font-medium mb-2">暂无素材文件</h3>
                          <p className="text-sm text-muted-foreground">
                            通过AI生成素材并保存到此处
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {materialFiles.map((file) => (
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
                                onClick={() => handleDeleteMaterialFile(file.id)}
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
          {!showOriginalPanel && !showFilesPanel && (
            <div className="w-full flex items-center justify-center">
              <div className="text-center space-y-4">
                <div className="p-4 bg-muted rounded-full w-fit mx-auto">
                  <Package className="w-8 h-8 text-muted-foreground" />
                </div>
                <div>
                  <h3 className="font-medium mb-2">请选择要显示的面板</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    使用上方按钮显示原文件面板或素材文件面板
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
          libraryType="material"
          availableContextTypes={['novel', 'outline', 'detailed', 'chapter', 'material', 'summary', 'imitation']}
        />

        {/* 文件导入对话框 */}
        <MaterialImportDialog
          open={importDialogOpen}
          onOpenChange={setImportDialogOpen}
          onImport={handleImport}
        />
      </div>
    </V2Layout>
  );
};

export default MaterialLibrary;