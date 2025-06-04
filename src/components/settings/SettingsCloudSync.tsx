
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import CloudUploadButton from '@/components/cloud/CloudUploadButton';
import { AISettings } from '@/types/settings';

interface SettingsCloudSyncProps {
  settings: AISettings;
  onUploadSuccess?: () => void;
}

const SettingsCloudSync: React.FC<SettingsCloudSyncProps> = ({ settings, onUploadSuccess }) => {
  // 准备提示词数据
  const preparePromptsData = () => {
    return {
      tagsPrompt: settings.tagsPrompt,
      writingPrompt: settings.writingPrompt,
      summaryPrompt: settings.summaryPrompt,
      outlinePrompt: settings.outlinePrompt
    };
  };

  // 准备上下文数据
  const prepareContextsData = () => {
    return {
      tagsContext: settings.tagsContext,
      writingContext: settings.writingContext,
      summaryContext: settings.summaryContext,
      outlineContext: settings.outlineContext
    };
  };

  // 准备完整设置数据
  const prepareAllSettingsData = () => {
    return settings;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">设置云端同步</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* 上传所有设置 */}
        <CloudUploadButton
          data={prepareAllSettingsData()}
          fileName={`AI设置-${new Date().toLocaleDateString()}`}
          fileType="settings"
          fileSubtype="complete"
          onSuccess={onUploadSuccess}
          className="w-full"
        />
        
        {/* 上传提示词设置 */}
        <CloudUploadButton
          data={preparePromptsData()}
          fileName={`提示词设置-${new Date().toLocaleDateString()}`}
          fileType="settings"
          fileSubtype="prompts"
          onSuccess={onUploadSuccess}
          variant="ghost"
          className="w-full"
        />
        
        {/* 上传上下文设置 */}
        <CloudUploadButton
          data={prepareContextsData()}
          fileName={`上下文设置-${new Date().toLocaleDateString()}`}
          fileType="settings"
          fileSubtype="contexts"
          onSuccess={onUploadSuccess}
          variant="ghost"
          className="w-full"
        />
      </CardContent>
    </Card>
  );
};

export default SettingsCloudSync;
