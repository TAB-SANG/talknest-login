
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Save, RefreshCw, LogIn } from 'lucide-react';
import { toast } from 'sonner';
import { useSettings } from '@/contexts/SettingsContext';
import { useNovelState } from '@/hooks/useNovelState';
import { useAuth } from '@/contexts/AuthContext'; // Updated import path
import { useNavigate } from 'react-router-dom';
import Header from '@/components/settings/Header';
import PromptSettings from '@/components/settings/PromptSettings';
import ContextSettings from '@/components/settings/ContextSettings';
import ImportDialog from '@/components/settings/ImportDialog';

const Settings = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { settings, updateSettings, isLoading, isSaving, saveSettings, getSettings } = useSettings();
  const { novels } = useNovelState();
  
  // 本地状态
  const [tagsPrompt, setTagsPrompt] = useState('');
  const [writingPrompt, setWritingPrompt] = useState('');
  const [summaryPrompt, setSummaryPrompt] = useState('');
  
  const [tagsContext, setTagsContext] = useState('');
  const [writingContext, setWritingContext] = useState('');
  const [summaryContext, setSummaryContext] = useState('');

  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [importType, setImportType] = useState<'tagsContext' | 'writingContext' | 'summaryContext' | null>(null);
  const [selectedNovelId, setSelectedNovelId] = useState<string | null>(null);
  const [selectedItems, setSelectedItems] = useState<{id: string, type: string}[]>([]);

  // 在组件挂载时加载最新设置
  useEffect(() => {
    const loadLatestSettings = async () => {
      try {
        const latestSettings = await getSettings();
        setTagsPrompt(latestSettings.tagsPrompt || '');
        setWritingPrompt(latestSettings.writingPrompt || '');
        setSummaryPrompt(latestSettings.summaryPrompt || '');
        setTagsContext(latestSettings.tagsContext || '');
        setWritingContext(latestSettings.writingContext || '');
        setSummaryContext(latestSettings.summaryContext || '');
      } catch (error) {
        console.error('加载设置失败:', error);
        toast.error('加载设置失败');
      }
    };

    loadLatestSettings();
  }, [getSettings]);

  // 当settings更新时，更新本地状态
  useEffect(() => {
    if (settings) {
      setTagsPrompt(settings.tagsPrompt || '');
      setWritingPrompt(settings.writingPrompt || '');
      setSummaryPrompt(settings.summaryPrompt || '');
      setTagsContext(settings.tagsContext || '');
      setWritingContext(settings.writingContext || '');
      setSummaryContext(settings.summaryContext || '');
    }
  }, [settings]);

  const handleSaveSettings = async () => {
    try {
      // 首先更新设置
      await updateSettings({
        tagsPrompt,
        writingPrompt,
        summaryPrompt,
        tagsContext,
        writingContext,
        summaryContext,
      });
      
      // 然后保存设置
      await saveSettings();
    } catch (error) {
      console.error('保存设置失败:', error);
      toast.error('保存设置失败');
    }
  };

  const resetToDefault = (setting: string) => {
    switch (setting) {
      case 'tagsPrompt':
        setTagsPrompt('你是一个标签维度专家。请根据用户提供的作品类型和主题，从知识库中选择16-22个最适合的标签维度。这些标签将用于指导小说写作。请确保标签覆盖多个方面且相互配合。');
        break;
      case 'writingPrompt':
        setWritingPrompt('你是一个小说写作专家。请根据用户的要求，结合最新一章内容和摘要，创作高质量的小说内容。确保风格一致，情节流畅，符合用户期望。');
        break;
      case 'summaryPrompt':
        setSummaryPrompt('你是一个小说摘要专家。请根据提供的小说内容，创建一个简洁但全面的摘要。摘要应包含主要情节发展、人物关系和关键转折点，但不要包含过多细节。');
        break;
      case 'tagsContext':
        setTagsContext('');
        break;
      case 'writingContext':
        setWritingContext('');
        break;
      case 'summaryContext':
        setSummaryContext('');
        break;
      default:
        break;
    }
  };

  const openImportDialog = (type: 'tagsContext' | 'writingContext' | 'summaryContext') => {
    setImportType(type);
    setImportDialogOpen(true);
    setSelectedNovelId(null);
    setSelectedItems([]);
  };

  const handleNovelSelect = (id: string) => {
    setSelectedNovelId(id);
    setSelectedItems([]);
  };

  const handleItemSelection = (id: string, type: string) => {
    setSelectedItems(prev => {
      const existingItem = prev.find(item => item.id === id && item.type === type);
      
      if (existingItem) {
        // 如果已存在，则移除（取消选择）
        return prev.filter(item => !(item.id === id && item.type === type));
      } else {
        // 如果不存在，则添加（选择）
        return [...prev, { id, type }];
      }
    });
  };

  const handleImportContent = () => {
    if (!selectedNovelId || !importType || selectedItems.length === 0) return;
    
    const novel = novels.find(n => n.id === selectedNovelId);
    if (!novel) return;

    let contentsToImport: string[] = [];
    
    selectedItems.forEach(item => {
      if (item.type === 'summary') {
        if (novel.summary) {
          contentsToImport.push(novel.summary);
        }
      } else if (item.type === 'chapter') {
        const chapter = novel.chapters.find(c => c.id === item.id);
        if (chapter && chapter.content) {
          contentsToImport.push(chapter.content);
        }
      }
    });

    // 合并所有选定的内容
    const combinedContent = contentsToImport.join('\n\n---\n\n');

    if (combinedContent) {
      switch (importType) {
        case 'tagsContext':
          setTagsContext(prevContext => 
            prevContext ? `${prevContext}\n\n---\n\n${combinedContent}` : combinedContent
          );
          break;
        case 'writingContext':
          setWritingContext(prevContext => 
            prevContext ? `${prevContext}\n\n---\n\n${combinedContent}` : combinedContent
          );
          break;
        case 'summaryContext':
          setSummaryContext(prevContext => 
            prevContext ? `${prevContext}\n\n---\n\n${combinedContent}` : combinedContent
          );
          break;
      }

      setImportDialogOpen(false);
      toast.success(`已导入 ${selectedItems.length} 个内容项`);
    }
  };

  const handleLogin = () => {
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <div className="max-w-screen-lg mx-auto p-4">
        {!user && (
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-yellow-700">
                  您当前未登录，设置将保存在本地。
                  <Button 
                    variant="link" 
                    className="p-0 h-auto text-yellow-700 underline" 
                    onClick={handleLogin}
                  >
                    登录
                  </Button>
                  以保存设置到云端。
                </p>
              </div>
            </div>
          </div>
        )}

        <Tabs defaultValue="prompt" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="prompt">AI前缀提示词</TabsTrigger>
            <TabsTrigger value="context">上下文环境</TabsTrigger>
          </TabsList>
          
          <TabsContent value="prompt">
            <PromptSettings 
              tagsPrompt={tagsPrompt}
              writingPrompt={writingPrompt}
              summaryPrompt={summaryPrompt}
              setTagsPrompt={setTagsPrompt}
              setWritingPrompt={setWritingPrompt}
              setSummaryPrompt={setSummaryPrompt}
              resetToDefault={resetToDefault}
            />
          </TabsContent>
          
          <TabsContent value="context">
            <ContextSettings 
              tagsContext={tagsContext}
              writingContext={writingContext}
              summaryContext={summaryContext}
              setTagsContext={setTagsContext}
              setWritingContext={setWritingContext}
              setSummaryContext={setSummaryContext}
              resetToDefault={resetToDefault}
              openImportDialog={openImportDialog}
            />
          </TabsContent>
        </Tabs>
        
        <div className="flex justify-end mt-6">
          <Button 
            onClick={handleSaveSettings} 
            disabled={isLoading || isSaving}
            className="bg-purple-600 hover:bg-purple-700"
          >
            {isSaving ? (
              <>
                <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                保存中...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                保存设置
              </>
            )}
          </Button>
        </div>
      </div>

      <ImportDialog 
        open={importDialogOpen}
        onOpenChange={setImportDialogOpen}
        novels={novels}
        selectedNovelId={selectedNovelId}
        onNovelSelect={handleNovelSelect}
        selectedItems={selectedItems}
        onItemSelection={handleItemSelection}
        onImport={handleImportContent}
      />
    </div>
  );
};

export default Settings;
