
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ChevronDown, ChevronUp, Cloud } from 'lucide-react';
import CloudUploadButton from '@/components/cloud/CloudUploadButton';
import { AISettings } from '@/types/settings';

interface SettingsCloudSyncProps {
  settings: AISettings;
  onUploadSuccess?: () => void;
}

const SettingsCloudSync: React.FC<SettingsCloudSyncProps> = ({ settings, onUploadSuccess }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedSettings, setSelectedSettings] = useState<string[]>([]);

  // 八个上传选项配置
  const uploadOptions = [
    {
      id: 'all_settings',
      label: '完整设置库',
      description: '包含所有AI设置',
      data: () => settings,
      subtype: 'complete'
    },
    {
      id: 'all_prompts',
      label: '所有提示词',
      description: '包含四个AI的提示词',
      data: () => ({
        tagsPrompt: settings.tagsPrompt,
        writingPrompt: settings.writingPrompt,
        summaryPrompt: settings.summaryPrompt,
        outlinePrompt: settings.outlinePrompt
      }),
      subtype: 'prompts'
    },
    {
      id: 'all_contexts',
      label: '所有上下文',
      description: '包含四个AI的上下文环境',
      data: () => ({
        tagsContext: settings.tagsContext,
        writingContext: settings.writingContext,
        summaryContext: settings.summaryContext,
        outlineContext: settings.outlineContext
      }),
      subtype: 'contexts'
    },
    {
      id: 'tags_prompt',
      label: '标签维度提示词',
      description: '标签维度AI的提示词设置',
      data: () => ({ tagsPrompt: settings.tagsPrompt }),
      subtype: 'tags_prompt'
    },
    {
      id: 'writing_prompt',
      label: '写作提示词',
      description: '写作AI的提示词设置',
      data: () => ({ writingPrompt: settings.writingPrompt }),
      subtype: 'writing_prompt'
    },
    {
      id: 'summary_prompt',
      label: '摘要提示词',
      description: '摘要AI的提示词设置',
      data: () => ({ summaryPrompt: settings.summaryPrompt }),
      subtype: 'summary_prompt'
    },
    {
      id: 'outline_prompt',
      label: '大纲提示词',
      description: '大纲AI的提示词设置',
      data: () => ({ outlinePrompt: settings.outlinePrompt }),
      subtype: 'outline_prompt'
    },
    {
      id: 'tags_context',
      label: '标签维度上下文',
      description: '标签维度AI的上下文环境',
      data: () => ({ tagsContext: settings.tagsContext }),
      subtype: 'tags_context'
    }
  ];

  // 处理选择
  const handleSelect = (optionId: string, checked: boolean) => {
    if (checked) {
      setSelectedSettings([...selectedSettings, optionId]);
    } else {
      setSelectedSettings(selectedSettings.filter(id => id !== optionId));
    }
  };

  // 准备上传数据
  const prepareUploadData = () => {
    const selectedOptions = uploadOptions.filter(option => 
      selectedSettings.includes(option.id)
    );
    
    return {
      selectedCount: selectedOptions.length,
      settings: selectedOptions.reduce((acc, option) => ({
        ...acc,
        [option.id]: option.data()
      }), {}),
      summary: {
        optionsCount: selectedOptions.length,
        optionNames: selectedOptions.map(option => option.label)
      }
    };
  };

  const hasSelectedItems = selectedSettings.length > 0;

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
                {selectedSettings.length > 0 && (
                  <Badge variant="secondary" className="text-xs">
                    已选择 {selectedSettings.length} 项
                  </Badge>
                )}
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
              选择要上传到云端的设置内容
            </div>

            {/* 选择列表 - 可滚动区域 */}
            <ScrollArea className="max-h-64 border rounded-md p-3">
              <div className="space-y-3">
                {uploadOptions.map(option => (
                  <div key={option.id} className="flex items-start space-x-3">
                    <Checkbox
                      id={`setting-${option.id}`}
                      checked={selectedSettings.includes(option.id)}
                      onCheckedChange={(checked) => 
                        handleSelect(option.id, checked as boolean)
                      }
                    />
                    <div className="flex-1 min-w-0">
                      <label 
                        htmlFor={`setting-${option.id}`} 
                        className="text-sm font-medium cursor-pointer"
                      >
                        {option.label}
                      </label>
                      <p className="text-xs text-muted-foreground mt-1">
                        {option.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>

            {/* 上传按钮 */}
            {hasSelectedItems && (
              <CloudUploadButton
                data={prepareUploadData()}
                fileName={`选中的设置-${new Date().toLocaleDateString()}`}
                fileType="settings"
                fileSubtype="selected"
                onSuccess={onUploadSuccess}
                variant="default"
                className="w-full"
              />
            )}

            {!hasSelectedItems && (
              <div className="text-center py-3 text-muted-foreground text-sm">
                请选择要上传的设置内容
              </div>
            )}
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
};

export default SettingsCloudSync;
