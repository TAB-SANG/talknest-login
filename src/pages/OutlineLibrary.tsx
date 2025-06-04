
import React, { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import SimpleOutlineHeader from '@/components/outline/SimpleOutlineHeader';
import OutlineCardWithCloudSync from '@/components/outline/OutlineCardWithCloudSync';
import OutlineCloudSyncDropdown from '@/components/outline/OutlineCloudSyncDropdown';
import { Button } from '@/components/ui/button';
import { ChevronLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSimpleOutlineOperations } from '@/hooks/useSimpleOutlineOperations';
import { toast } from 'sonner';

const OutlineLibrary = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const {
    localOutlines,
    cloudOutlines,
    savedNovelOutlines,
    rules,
    loadLocalOutlines,
    loadCloudOutlines,
    loadSavedNovelOutlines,
    deleteOutlineFile,
    deleteRule
  } = useSimpleOutlineOperations();

  const handleBackToDashboard = () => {
    navigate('/');
  };

  const handleLogin = () => {
    navigate('/login');
  };

  const handleLoadFromCloud = async () => {
    if (!user) {
      toast.error('请先登录');
      return;
    }

    try {
      setIsLoading(true);
      await loadLocalOutlines();
      await loadCloudOutlines();
      await loadSavedNovelOutlines();
      toast.success('从云端加载成功');
    } catch (error) {
      console.error('从云端加载失败:', error);
      toast.error('从云端加载失败');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteOutline = async (outlineId: string) => {
    try {
      await deleteOutlineFile(outlineId);
      toast.success('大纲已删除');
    } catch (error) {
      console.error('删除大纲失败:', error);
      toast.error('删除大纲失败');
    }
  };

  const handleDeleteRule = async (ruleId: string) => {
    try {
      await deleteRule(ruleId);
      toast.success('规则已删除');
    } catch (error) {
      console.error('删除规则失败:', error);
      toast.error('删除规则失败');
    }
  };

  const allOutlines = [
    ...localOutlines,
    ...cloudOutlines,
    ...savedNovelOutlines
  ];

  return (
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
        isLoading={isLoading}
        isUserLoggedIn={!!user}
        onLoadFromCloud={handleLoadFromCloud}
        onLogin={handleLogin}
      />

      <div className="max-w-screen-xl mx-auto p-4 space-y-8">
        {user && (
          <OutlineCloudSyncDropdown 
            outlineFiles={allOutlines}
            rules={rules}
            onUploadSuccess={() => {
              console.log('大纲上传成功');
            }}
          />
        )}

        <section>
          <h2 className="text-xl font-semibold mb-4">生成的大纲</h2>
          {allOutlines.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              暂无生成的大纲
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {allOutlines.map((outline) => (
                <OutlineCardWithCloudSync
                  key={outline.id}
                  outline={outline}
                  onEdit={() => {}}
                  onView={() => {}}
                  onDelete={() => handleDeleteOutline(outline.id)}
                />
              ))}
            </div>
          )}
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-4">大纲规则</h2>
          {rules.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              暂无保存的规则
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {rules.map((rule) => {
                const ruleAsOutline = {
                  id: rule.id,
                  name: rule.rule_name,
                  rules: [rule],
                  createdAt: new Date().toISOString()
                };
                
                return (
                  <OutlineCardWithCloudSync
                    key={rule.id}
                    outline={ruleAsOutline}
                    onEdit={() => {}}
                    onView={() => {}}
                    onDelete={() => handleDeleteRule(rule.id)}
                  />
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default OutlineLibrary;
