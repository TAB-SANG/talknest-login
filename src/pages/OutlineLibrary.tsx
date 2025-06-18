
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { ChevronLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import SimpleOutlineHeader from '@/components/outline/SimpleOutlineHeader';
import OutlineSidebar from '@/components/outline/OutlineSidebar';
import OutlineContentViewer from '@/components/outline/OutlineContentViewer';
import OutlineGenerationDialog from '@/components/outline/OutlineGenerationDialog';
import { useOutlineOperations } from '@/hooks/useOutlineOperations';
import { useAiFunctionTips } from '@/hooks/useAiFunctionTips';
import AiFunctionTipDialog from '@/components/ai/AiFunctionTipDialog';

const OutlineLibrary = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { currentTip, showTip, closeTip, getFunctionName } = useAiFunctionTips();
  
  const {
    outlineFiles,
    selectedFileId,
    setSelectedFileId,
    rulesFiles,
    selectedRulesFileId,
    setSelectedRulesFileId,
    isGenerating,
    generateOutline,
    loadFiles
  } = useOutlineOperations();

  const [isGenerationDialogOpen, setIsGenerationDialogOpen] = useState(false);

  useEffect(() => {
    loadFiles();
  }, [loadFiles]);

  const selectedOutlineFile = outlineFiles.find(f => f.id === selectedFileId);
  const selectedRulesFile = rulesFiles.find(f => f.id === selectedRulesFileId);

  const handleBackToDashboard = () => {
    navigate('/');
  };

  const handleGenerateOutline = async () => {
    if (!user) {
      toast.error('请先登录');
      return;
    }

    if (!selectedRulesFileId) {
      toast.error('请先选择规则文件');
      return;
    }

    // 显示AI功能提示，如果返回true说明显示了提示，暂停执行
    if (showTip('outline')) {
      return;
    }

    try {
      await generateOutline(selectedRulesFileId);
      setIsGenerationDialogOpen(false);
    } catch (error) {
      console.error('生成大纲失败:', error);
      toast.error('生成大纲失败');
    }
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
        
        <SimpleOutlineHeader 
          title="大纲库"
          isUserLoggedIn={!!user}
        />

        <div className="max-w-screen-xl mx-auto p-4">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div className="lg:col-span-1">
              <OutlineSidebar
                files={outlineFiles}
                selectedFileId={selectedFileId}
                onFileSelect={setSelectedFileId}
                rulesFiles={rulesFiles}
                selectedRulesFileId={selectedRulesFileId}
                onRulesFileSelect={setSelectedRulesFileId}
                onGenerateDialogOpen={() => setIsGenerationDialogOpen(true)}
                onFilesReload={loadFiles}
              />
            </div>

            <div className="lg:col-span-3">
              <OutlineContentViewer
                file={selectedOutlineFile}
                rulesFile={selectedRulesFile}
              />
            </div>
          </div>
        </div>

        <OutlineGenerationDialog
          open={isGenerationDialogOpen}
          onOpenChange={setIsGenerationDialogOpen}
          rulesFiles={rulesFiles}
          onGenerate={handleGenerateOutline}
          isGenerating={isGenerating}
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

export default OutlineLibrary;
