
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import SimpleOutlineHeader from '@/components/outline/SimpleOutlineHeader';
import { toast } from 'sonner';

// 简化版的大纲文件类型
interface OutlineFile {
  id: string;
  name: string;
  content: any[];
  createdAt: string;
}

interface RulesFile {
  id: string;
  name: string;
  content: any[];
  createdAt: string;
}

const OutlineLibrary = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [outlineFiles, setOutlineFiles] = useState<OutlineFile[]>([]);
  const [rulesFiles, setRulesFiles] = useState<RulesFile[]>([]);
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);
  const [selectedRulesFileId, setSelectedRulesFileId] = useState<string | null>(null);
  const [generatedOutline, setGeneratedOutline] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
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
            const newRulesFile: RulesFile = {
              id: Date.now().toString(),
              name: state.cloudFileName,
              content: cloudData,
              createdAt: new Date().toISOString()
            };
            setRulesFiles(prev => [...prev, newRulesFile]);
            toast.success(`已从云端加载大纲规则: ${state.cloudFileName}`);
          } else {
            console.log('云端大纲规则数据格式不正确:', cloudData);
            toast.warning('云端大纲规则数据格式不正确');
          }
        } else if (state.cloudFileSubtype === 'generated') {
          // 生成的大纲数据
          if (Array.isArray(cloudData)) {
            // 创建新的大纲文件
            const newOutlineFile: OutlineFile = {
              id: Date.now().toString(),
              name: state.cloudFileName,
              content: cloudData,
              createdAt: new Date().toISOString()
            };
            setOutlineFiles(prev => [...prev, newOutlineFile]);
            toast.success(`已从云端加载生成大纲: ${state.cloudFileName}`);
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
  }, [location.state]);

  const handleBack = () => {
    navigate('/dashboard');
  };

  const handleFileSelect = (fileId: string) => {
    setSelectedFileId(fileId);
    const file = outlineFiles.find(f => f.id === fileId);
    if (file) {
      setGeneratedOutline(file.content);
    }
  };

  const handleRulesFileSelect = (fileId: string) => {
    setSelectedRulesFileId(fileId);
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
      
      // 模拟生成大纲
      setGeneratedOutline([
        { id: '1', title: '第一章', content: '开篇内容' },
        { id: '2', title: '第二章', content: '发展内容' }
      ]);
      toast.success('大纲生成成功');
    } catch (err: any) {
      console.error('生成大纲失败:', err);
      toast.error('生成大纲失败');
    } finally {
      setIsGenerating(false);
    }
  };

  const createOutlineFile = (name: string, content: any[]) => {
    const newFile: OutlineFile = {
      id: Date.now().toString(),
      name,
      content,
      createdAt: new Date().toISOString()
    };
    setOutlineFiles(prev => [...prev, newFile]);
    return true;
  };

  const createRulesFile = (name: string, content: any[]) => {
    const newFile: RulesFile = {
      id: Date.now().toString(),
      name,
      content,
      createdAt: new Date().toISOString()
    };
    setRulesFiles(prev => [...prev, newFile]);
    return true;
  };

  const deleteOutlineFile = (id: string) => {
    setOutlineFiles(prev => prev.filter(f => f.id !== id));
  };

  const deleteRulesFile = (id: string) => {
    setRulesFiles(prev => prev.filter(f => f.id !== id));
  };

  const renameOutlineFile = (id: string, newName: string) => {
    setOutlineFiles(prev => prev.map(f => f.id === id ? { ...f, name: newName } : f));
  };

  const renameRulesFile = (id: string, newName: string) => {
    setRulesFiles(prev => prev.map(f => f.id === id ? { ...f, name: newName } : f));
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* 侧边栏 */}
      <div className="w-80 border-r bg-card p-4">
        <h2 className="font-semibold mb-4">文件管理</h2>
        
        <div className="space-y-4">
          <div>
            <h3 className="font-medium mb-2">大纲文件</h3>
            <div className="space-y-2">
              {outlineFiles.map(file => (
                <div
                  key={file.id}
                  className={`p-2 rounded cursor-pointer ${
                    selectedFileId === file.id ? 'bg-primary text-primary-foreground' : 'bg-muted hover:bg-muted/80'
                  }`}
                  onClick={() => handleFileSelect(file.id)}
                >
                  {file.name}
                </div>
              ))}
            </div>
          </div>
          
          <div>
            <h3 className="font-medium mb-2">规则文件</h3>
            <div className="space-y-2">
              {rulesFiles.map(file => (
                <div
                  key={file.id}
                  className={`p-2 rounded cursor-pointer ${
                    selectedRulesFileId === file.id ? 'bg-primary text-primary-foreground' : 'bg-muted hover:bg-muted/80'
                  }`}
                  onClick={() => handleRulesFileSelect(file.id)}
                >
                  {file.name}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      
      {/* 主内容区 */}
      <div className="flex-1 p-4">
        <SimpleOutlineHeader onBack={handleBack} />
        <div className="mb-4">
          <Button onClick={handleGenerate} disabled={isGenerating || !selectedRulesFileId}>
            {isGenerating ? '生成中...' : '生成大纲'}
          </Button>
          {error && <p className="text-red-500">{error}</p>}
        </div>
        
        {/* 大纲内容显示 */}
        <div className="border rounded-lg p-4">
          <h3 className="font-medium mb-4">大纲内容</h3>
          {generatedOutline.length > 0 ? (
            <div className="space-y-4">
              {generatedOutline.map((item, index) => (
                <div key={index} className="p-3 bg-muted rounded-lg">
                  <h4 className="font-medium">{item.title || `项目 ${index + 1}`}</h4>
                  <p className="text-sm text-muted-foreground mt-1">
                    {item.content || JSON.stringify(item).substring(0, 100)}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground">暂无大纲内容</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default OutlineLibrary;
