
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { ChevronLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import SimpleKnowledgeHeader from '@/components/knowledge/SimpleKnowledgeHeader';
import TagDimensionsSidebar from '@/components/knowledge/TagDimensionsSidebar';
import TagDisplayArea from '@/components/knowledge/TagDisplayArea';
import TagGenerationForm from '@/components/knowledge/TagGenerationForm';
import TagGenerationDialog from '@/components/knowledge/TagGenerationDialog';
import { useAiGeneration } from '@/contexts/AiGenerationContext';
import { useAiFunctionTips } from '@/hooks/useAiFunctionTips';
import AiFunctionTipDialog from '@/components/ai/AiFunctionTipDialog';
import { TagDimensionsFile, TagDimensionsEntry } from '@/types/tagDimensionsFile';
import { TagDimensionsFileService } from '@/services/TagDimensionsFileService';

const KnowledgeBase = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { generateTagDimensions, isTagsProcessing } = useAiGeneration();
  const { currentTip, showTip, closeTip, getFunctionName } = useAiFunctionTips();
  
  const [files, setFiles] = useState<TagDimensionsFile[]>([]);
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);
  const [promptText, setPromptText] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const loadFiles = () => {
    const loadedFiles = TagDimensionsFileService.getAllFiles();
    setFiles(loadedFiles);
    if (loadedFiles.length > 0 && !selectedFileId) {
      setSelectedFileId(loadedFiles[0].id);
    }
  };

  useEffect(() => {
    loadFiles();
  }, []);

  const selectedFile = files.find(f => f.id === selectedFileId);

  const handleBackToDashboard = () => {
    navigate('/');
  };

  const handleLoadFromCloud = async () => {
    setIsLoading(true);
    try {
      // 这里可以添加从云端加载的逻辑
      toast.info('云端加载功能正在开发中');
    } catch (error) {
      toast.error('从云端加载失败');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = () => {
    navigate('/login');
  };

  const handleGenerate = async () => {
    if (!user) {
      toast.error('请先登录');
      return;
    }

    if (!promptText.trim()) {
      toast.warning('请输入生成提示');
      return;
    }

    // 显示AI功能提示，如果返回true说明显示了提示，暂停执行
    if (showTip('tags')) {
      return;
    }

    try {
      console.log('开始生成标签维度，提示:', promptText);
      const tags = await generateTagDimensions(promptText);
      
      if (tags && tags.length > 0) {
        const entries: TagDimensionsEntry[] = tags.map((tag, index) => ({
          id: `tag-${index}`,
          content: tag,
          explanation: `AI生成的标签维度: ${tag}`,
          tags: [tag]
        }));

        const newFile = TagDimensionsFileService.createFile(
          `AI生成标签-${new Date().toLocaleDateString()}`,
          entries
        );
        
        setFiles(prev => [newFile, ...prev]);
        setSelectedFileId(newFile.id);
        setPromptText('');
        toast.success(`成功生成 ${tags.length} 个标签维度`);
      }
    } catch (error) {
      console.error('生成标签维度失败:', error);
      toast.error('生成标签维度失败');
    }
  };

  const handleFileSelect = (file: TagDimensionsFile) => {
    setSelectedFileId(file.id);
  };

  const handleFileDelete = (id: string) => {
    const success = TagDimensionsFileService.deleteFile(id);
    if (success) {
      setFiles(prev => prev.filter(f => f.id !== id));
      if (selectedFileId === id) {
        setSelectedFileId(null);
      }
      toast.success('文件已删除');
    } else {
      toast.error('删除文件失败');
    }
  };

  const handleFileRename = (id: string, newName: string) => {
    const success = TagDimensionsFileService.renameFile(id, newName);
    if (success) {
      setFiles(prev => prev.map(f => 
        f.id === id ? { ...f, name: newName } : f
      ));
      toast.success('文件已重命名');
    } else {
      toast.error('重命名文件失败');
    }
  };

  const handleFileContentEdit = (id: string, newContent: string, tags: string[]) => {
    const success = TagDimensionsFileService.updateFileContent(id, newContent, tags);
    if (success) {
      setFiles(prev => prev.map(f => 
        f.id === id ? { ...f, content: newContent, tags } : f
      ));
      toast.success('文件内容已更新');
    } else {
      toast.error('更新文件内容失败');
    }
  };

  const handleFileUpdated = (fileId: string, content: string, tags: string[]) => {
    const updatedFiles = files.map(file => 
      file.id === fileId 
        ? { ...file, content, tags }
        : file
    );
    setFiles(updatedFiles);
  };

  return (
    <>
      <div className="min-h-screen bg-background">
        <div className="max-w-screen-xl mx-auto pt-4 px-4">
          <Button 
            variant="ghost" 
            className="flex items-center gap-1 mb-2" 
            onClick={handleBackToDashboard}
          >
            <ChevronLeft className="h-4 w-4" />
            <span>返回仪表盘</span>
          </Button>
        </div>
        
        <SimpleKnowledgeHeader 
          title="标签维度知识库"
          isLoading={isLoading}
          isUserLoggedIn={!!user}
          onLoadFromCloud={handleLoadFromCloud}
          onLogin={handleLogin}
        />

        <div className="max-w-screen-xl mx-auto p-4">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div className="lg:col-span-1">
              <TagDimensionsSidebar
                files={files}
                selectedFileId={selectedFileId}
                onFileSelect={handleFileSelect}
                onFileDelete={handleFileDelete}
                onFileRename={handleFileRename}
                onFileContentEdit={handleFileContentEdit}
                onRefreshFiles={loadFiles}
              />
              
              <div className="mt-6 p-4 border rounded-lg">
                <h3 className="font-medium mb-4">快速生成</h3>
                <TagGenerationForm
                  promptText={promptText}
                  setPromptText={setPromptText}
                  onGenerate={handleGenerate}
                  isGenerating={isTagsProcessing}
                  isUserLoggedIn={!!user}
                />
              </div>
            </div>

            <div className="lg:col-span-3">
              <TagDisplayArea
                selectedFile={selectedFile}
                onFileUpdated={handleFileUpdated}
              />
            </div>
          </div>
        </div>

        <TagGenerationDialog
          open={isDialogOpen}
          onOpenChange={setIsDialogOpen}
          onGenerate={async (prompt: string) => {
            const tags = await generateTagDimensions(prompt);
            if (tags && tags.length > 0) {
              loadFiles();
            }
            return tags;
          }}
          isGenerating={isTagsProcessing}
          existingFiles={files}
          onFileCreated={loadFiles}
          onFileUpdated={handleFileUpdated}
        />
      </div>

      {/* AI功能提示弹框 */}
      <AiFunctionTipDialog
        open={currentTip.isOpen}
        onOpenChange={closeTip}
        functionName={getFunctionName(currentTip.functionType)}
      />
    </>
  );
};

export default KnowledgeBase;
