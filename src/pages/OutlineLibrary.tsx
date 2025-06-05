import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { useOutlineFiles } from '@/hooks/outline/useOutlineFiles';
import { useRulesFiles } from '@/hooks/outline/useRulesFiles';
import { useOutlineGeneration } from '@/hooks/outline/useOutlineGeneration';
import OutlineSidebar from '@/components/outline/OutlineSidebar';
import OutlineContentViewer from '@/components/outline/OutlineContentViewer';
import SimpleOutlineHeader from '@/components/outline/SimpleOutlineHeader';
import { toast } from 'sonner';

const OutlineLibrary = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { 
    outlineFiles, 
    createOutlineFile, 
    deleteOutlineFile, 
    renameOutlineFile,
    loadOutlineFileContent 
  } = useOutlineFiles();
  const { 
    rulesFiles, 
    createRulesFile, 
    deleteRulesFile, 
    renameRulesFile,
    loadRulesFileContent 
  } = useRulesFiles();
  const { 
    generatedOutline, 
    isLoading, 
    error, 
    generateOutline 
  } = useOutlineGeneration();
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);
  const [selectedRulesFileId, setSelectedRulesFileId] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  // 处理从云端文件管理器传递的数据
  useEffect(() => {
    const state = location.state as any;
    if (state?.cloudFileData && state?.cloudFileName) {
      console.log('大纲库页面接收到云端文件数据:', {
        fileName: state.cloudFileName,
        fileId: state.cloudFileId,
        subtype: state.cloudFileSubtype,
        dataKeys: Object.keys(state.cloudFileData)
      });

      try {
        const cloudData = state.cloudFileData;
        
        if (state.cloudFileSubtype === 'rules') {
          // 大纲规则数据
          if (Array.isArray(cloudData)) {
            // 创建新的规则文件
            const success = createRulesFile(state.cloudFileName, cloudData);
            if (success) {
              toast.success(`已从云端加载大纲规则: ${state.cloudFileName}`);
            } else {
              toast.error('加载大纲规则失败');
            }
          } else {
            console.log('云端大纲规则数据格式不正确:', cloudData);
            toast.warning('云端大纲规则数据格式不正确');
          }
        } else if (state.cloudFileSubtype === 'generated') {
          // 生成的大纲数据
          if (Array.isArray(cloudData)) {
            // 创建新的大纲文件
            const success = createOutlineFile(state.cloudFileName, cloudData);
            if (success) {
              toast.success(`已从云端加载生成大纲: ${state.cloudFileName}`);
            } else {
              toast.error('加载生成大纲失败');
            }
          } else {
            console.log('云端生成大纲数据格式不正确:', cloudData);
            toast.warning('云端生成大纲数据格式不正确');
          }
        } else {
          // 其他格式的大纲数据
          console.log('未识别的大纲文件格式，数据内容:', cloudData);
          toast.warning(`大纲文件格式未识别: ${state.cloudFileName}`);
        }
      } catch (error) {
        console.error('加载云端大纲文件失败:', error);
        toast.error('加载云端大纲文件失败');
      }

      // 清除导航状态以避免重复处理
      window.history.replaceState({}, document.title);
    }
  }, [location.state, createRulesFile, createOutlineFile]);

  const handleBack = () => {
    navigate('/dashboard');
  };

  const handleFileSelect = (fileId: string) => {
    setSelectedFileId(fileId);
    loadOutlineFileContent(fileId);
  };

  const handleRulesFileSelect = (fileId: string) => {
    setSelectedRulesFileId(fileId);
    loadRulesFileContent(fileId);
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      if (!selectedRulesFileId) {
        toast.error('请先选择一个规则文件');
        return;
      }
      const rulesFile = rulesFiles.find(file => file.id === selectedRulesFileId);
      if (!rulesFile) {
        toast.error('找不到选定的规则文件');
        return;
      }
      
      await generateOutline(rulesFile.content);
      toast.success('大纲生成成功');
    } catch (err: any) {
      console.error('生成大纲失败:', err);
      toast.error('生成大纲失败');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex">
      <OutlineSidebar
        outlineFiles={outlineFiles}
        rulesFiles={rulesFiles}
        selectedFileId={selectedFileId}
        selectedRulesFileId={selectedRulesFileId}
        onCreateOutlineFile={createOutlineFile}
        onCreateRulesFile={createRulesFile}
        onDeleteOutlineFile={deleteOutlineFile}
        onDeleteRulesFile={deleteRulesFile}
        onRenameOutlineFile={renameOutlineFile}
        onRenameRulesFile={renameRulesFile}
        onFileSelect={handleFileSelect}
        onRulesFileSelect={handleRulesFileSelect}
      />
      <div className="flex-1 p-4">
        <SimpleOutlineHeader onBack={handleBack} />
        <div className="mb-4">
          <Button onClick={handleGenerate} disabled={isGenerating || !selectedRulesFileId}>
            {isGenerating ? '生成中...' : '生成大纲'}
          </Button>
          {error && <p className="text-red-500">{error}</p>}
        </div>
        <OutlineContentViewer generatedOutline={generatedOutline} isLoading={isLoading} />
      </div>
    </div>
  );
};

export default OutlineLibrary;
