
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ChevronDown, ChevronUp, Cloud } from 'lucide-react';
import CloudUploadButton from '@/components/cloud/CloudUploadButton';
import { Novel } from '@/types/novel';

interface NovelCloudSyncDropdownProps {
  novels: Novel[];
  onUploadSuccess?: () => void;
}

const NovelCloudSyncDropdown: React.FC<NovelCloudSyncDropdownProps> = ({ 
  novels, 
  onUploadSuccess 
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedNovels, setSelectedNovels] = useState<string[]>([]);

  // 简化上传选项，只有完整小说库和单个小说两种模式
  const uploadOptions = [
    {
      id: 'complete_library',
      label: '完整小说库',
      description: `包含所有${novels.length}部小说`,
      type: 'complete',
      data: novels
    },
    ...novels.map(novel => ({
      id: novel.id,
      label: novel.title,
      description: `${novel.chapters?.length || 0}章节，${novel.chapters?.reduce((total, chapter) => total + (chapter.content?.length || 0), 0).toLocaleString() || 0}字`,
      type: 'single',
      data: novel
    }))
  ];

  const handleSelect = (optionId: string, checked: boolean) => {
    if (checked) {
      setSelectedNovels([...selectedNovels, optionId]);
    } else {
      setSelectedNovels(selectedNovels.filter(id => id !== optionId));
    }
  };

  const handleUploadSuccess = () => {
    setSelectedNovels([]);
    if (onUploadSuccess) {
      onUploadSuccess();
    }
  };

  const hasSelectedItems = selectedNovels.length > 0;

  return (
    <Card>
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CollapsibleTrigger asChild>
          <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors">
            <CardTitle className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <Cloud className="h-4 w-4" />
                <span>小说云端同步</span>
              </div>
              <div className="flex items-center gap-2">
                {selectedNovels.length > 0 && (
                  <Badge variant="secondary" className="text-xs">
                    已选择 {selectedNovels.length} 项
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
              选择要上传到云端的小说内容
            </div>

            <ScrollArea className="max-h-64 border rounded-md p-3">
              <div className="space-y-3">
                {uploadOptions.map(option => (
                  <div key={option.id} className="flex items-start space-x-3">
                    <Checkbox
                      id={`novel-${option.id}`}
                      checked={selectedNovels.includes(option.id)}
                      onCheckedChange={(checked) => 
                        handleSelect(option.id, checked as boolean)
                      }
                    />
                    <div className="flex-1 min-w-0">
                      <label 
                        htmlFor={`novel-${option.id}`} 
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

            {hasSelectedItems && (
              <div className="space-y-2">
                {selectedNovels.map(selectedId => {
                  const option = uploadOptions.find(opt => opt.id === selectedId);
                  if (!option) return null;
                  
                  return (
                    <CloudUploadButton
                      key={selectedId}
                      data={option.type === 'complete' ? { novels: option.data } : { novel: option.data }}
                      fileName={option.label}
                      fileType="novel"
                      fileSubtype={option.type}
                      onSuccess={handleUploadSuccess}
                      variant="outline"
                      className="w-full"
                    />
                  );
                })}
              </div>
            )}

            {!hasSelectedItems && (
              <div className="text-center py-3 text-muted-foreground text-sm">
                请选择要上传的小说内容
              </div>
            )}
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
};

export default NovelCloudSyncDropdown;
