
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ChevronDown, ChevronUp, Cloud, Upload } from 'lucide-react';
import CloudUploadButton from '@/components/cloud/CloudUploadButton';
import { AISettings } from '@/types/settings';

interface SettingsCloudSyncProps {
  settings: AISettings;
  onUploadSuccess?: () => void;
}

const SettingsCloudSync: React.FC<SettingsCloudSyncProps> = ({ settings, onUploadSuccess }) => {
  const [isOpen, setIsOpen] = useState(false);

  // 准备完整设置数据用于上传
  const prepareFullSettingsData = () => {
    return {
      tagsPrompt: settings.tagsPrompt,
      writingPrompt: settings.writingPrompt,
      summaryPrompt: settings.summaryPrompt,
      outlinePrompt: settings.outlinePrompt,
      tagsContext: settings.tagsContext,
      writingContext: settings.writingContext,
      summaryContext: settings.summaryContext,
      outlineContext: settings.outlineContext,
    };
  };

  const generateFileName = () => {
    const now = new Date();
    const dateStr = now.toLocaleDateString('zh-CN').replace(/\//g, '-');
    const timeStr = now.toLocaleTimeString('zh-CN', { hour12: false }).replace(/:/g, '-');
    return `完整设置-${dateStr}-${timeStr}`;
  };

  return (
    <Card>
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CollapsibleTrigger asChild>
          <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors">
            <CardTitle className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <Cloud className="h-4 w-4" />
                <span>设置云端同步</span>
              </div>
              <div className="flex items-center gap-2">
                {isOpen ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </div>
            </CardTitle>
          </CardHeader>
        </CollapsibleTrigger>
        
        <CollapsibleContent>
          <CardContent className="space-y-4">
            <div className="text-sm text-muted-foreground mb-3">
              上传和加载都是完整设置，确保数据完整性和一致性
            </div>

            {/* 全量上传按钮 */}
            <div className="flex flex-col gap-3">
              <div className="text-sm font-medium">上传完整设置到云端：</div>
              <CloudUploadButton
                data={prepareFullSettingsData()}
                fileName={generateFileName()}
                fileType="settings"
                fileSubtype="complete_settings"
                onSuccess={onUploadSuccess}
                variant="default"
                size="default"
                className="w-full"
              >
                <Upload className="mr-2 h-4 w-4" />
                上传完整设置到云端
              </CloudUploadButton>
            </div>

            <div className="text-xs text-muted-foreground mt-2 p-2 bg-muted/50 rounded">
              <strong>说明：</strong>
              <br />• 上传：将所有AI提示词和上下文环境一次性上传到云端
              <br />• 加载：从云端文件管理器选择设置文件，完整加载到本地
              <br />• 这样可以避免部分设置丢失的问题
            </div>
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
};

export default SettingsCloudSync;
