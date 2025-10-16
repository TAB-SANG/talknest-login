
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ChevronDown, ChevronUp, Cloud } from 'lucide-react';
import CloudUploadButton from '@/components/cloud/CloudUploadButton';
import { OutlineRule, OutlineFile, ChapterOutlineFile } from '@/types/outline';
import { useChapterOutlineOperations } from '@/hooks/outline/useChapterOutlineOperations';

interface OutlineCloudSyncDropdownProps {
  outlineFiles: OutlineFile[];
  rules: OutlineRule[];
  onUploadSuccess?: () => void;
}

const OutlineCloudSyncDropdown: React.FC<OutlineCloudSyncDropdownProps> = ({ 
  outlineFiles, 
  rules, 
  onUploadSuccess 
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);

  // 本地章纲文件
  const { files: chapterOutlineFiles } = useChapterOutlineOperations();

  // 准备上传选项（大纲与规则）
  const uploadOptions = [
    ...(rules.length > 0 ? [{
      id: 'current_rules',
      label: '当前规则集',
      description: `当前编辑器中的${rules.length}条规则`,
      data: () => ({ rules, fileName: '当前规则集', totalRules: rules.length }),
      subtype: 'current_rules'
    }] : []),
    ...outlineFiles.map(file => ({
      id: file.id,
      label: file.name,
      description: file.isGeneratedOutline 
        ? `生成的大纲 (${file.rules?.length || 0}条规则)` 
        : `规则文件 (${file.rules?.length || 0}条规则)`,
      data: () => ({
        rules: file.rules || [],
        fileName: file.name,
        totalRules: file.rules?.length || 0,
        generatedOutline: file.content || file.outlineContent
      }),
      subtype: file.isGeneratedOutline ? 'generated' : 'rules'
    }))
  ];

  const handleSelect = (optionId: string, checked: boolean) => {
    if (checked) {
      setSelectedItems([...selectedItems, optionId]);
    } else {
      setSelectedItems(selectedItems.filter(id => id !== optionId));
    }
  };

  const prepareUploadData = () => {
    const selectedOptions = uploadOptions.filter(option => 
      selectedItems.includes(option.id)
    );
    
    return {
      selectedCount: selectedOptions.length,
      outlines: selectedOptions.reduce((acc, option) => ({
        ...acc,
        [option.id]: option.data()
      }), {}),
      summary: {
        optionsCount: selectedOptions.length,
        optionNames: selectedOptions.map(option => option.label)
      }
    };
  };

  const prepareChapterOutlineData = (file: ChapterOutlineFile) => ({
    id: file.id,
    name: file.name,
    sourceOutlineId: file.sourceOutlineId,
    sourceOutlineName: file.sourceOutlineName,
    chapters: file.chapters,
    totalChapters: file.totalChapters,
    currentBatch: file.currentBatch,
    textContent: file.textContent,
    createdAt: file.createdAt,
    updatedAt: file.updatedAt
  });

  const hasSelectedItems = selectedItems.length > 0;

  if (uploadOptions.length === 0 && chapterOutlineFiles.length === 0) {
    return null;
  }

  return (
    <Card>
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CollapsibleTrigger asChild>
          <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors">
            <CardTitle className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <Cloud className="h-4 w-4" />
                <span>大纲云端同步</span>
              </div>
              <div className="flex items-center gap-2">
                {selectedItems.length > 0 && (
                  <Badge variant="secondary" className="text-xs">
                    已选择 {selectedItems.length} 项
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
            {/* 大纲与规则批量上传 */}
            {uploadOptions.length > 0 && (
              <>
                <div className="text-sm text-muted-foreground mb-3">
                  选择要上传到云端的大纲内容
                </div>

                <ScrollArea className="max-h-64 border rounded-md p-3">
                  <div className="space-y-3">
                    {uploadOptions.map(option => (
                      <div key={option.id} className="flex items-start space-x-3">
                        <Checkbox
                          id={`outline-${option.id}`}
                          checked={selectedItems.includes(option.id)}
                          onCheckedChange={(checked) => 
                            handleSelect(option.id, checked as boolean)
                          }
                        />
                        <div className="flex-1 min-w-0">
                          <label 
                            htmlFor={`outline-${option.id}`} 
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

                {hasSelectedItems ? (
                  <CloudUploadButton
                    data={prepareUploadData()}
                    fileName={`选中的大纲-${new Date().toLocaleDateString()}`}
                    fileType="outline"
                    fileSubtype="selected"
                    onSuccess={() => {
                      setSelectedItems([]);
                      onUploadSuccess?.();
                    }}
                    variant="default"
                    className="w-full"
                  />
                ) : (
                  <div className="text-center py-3 text-muted-foreground text-sm">
                    请选择要上传的大纲内容
                  </div>
                )}
              </>
            )}

            {/* 章纲上传区：逐个上传，文件类型为 chapter_outline */}
            {chapterOutlineFiles.length > 0 && (
              <div className="space-y-2">
                <div className="text-sm font-medium">章纲文件上传</div>
                <div className="space-y-2">
                  {chapterOutlineFiles.map((file) => (
                    <CloudUploadButton
                      key={file.id}
                      data={prepareChapterOutlineData(file)}
                      fileName={file.name}
                      fileType="chapter_outline"
                      onSuccess={onUploadSuccess}
                      variant="outline"
                      className="w-full justify-start"
                    >
                      📋 {file.name}（{file.chapters.length}章）
                    </CloudUploadButton>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
};

export default OutlineCloudSyncDropdown;
