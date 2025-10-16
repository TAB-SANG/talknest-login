
import React, { useState, useEffect } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ImportedItem } from './types';
import { OutlineFile } from '@/types/outline';
import { OutlineFileService } from '@/services/OutlineFileService';

interface OutlineFilesSelectorProps {
  selectedItems: ImportedItem[];
  onItemSelection: (id: string, type: string, label: string) => void;
  isForRules?: boolean; // 是否是为大纲规则选择器
}

const OutlineFilesSelector: React.FC<OutlineFilesSelectorProps> = ({
  selectedItems,
  onItemSelection,
  isForRules = false
}) => {
  const [outlineFiles, setOutlineFiles] = useState<OutlineFile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadOutlineFiles = () => {
      try {
        setLoading(true);
        const files = OutlineFileService.getSortedFiles();
        
        if (isForRules) {
          // 对于大纲规则，只显示规则文件（非生成的大纲）
          setOutlineFiles(files.filter(file => !file.isGeneratedOutline));
        } else {
          // 对于写作AI，只显示生成的大纲文件
          setOutlineFiles(files.filter(file => file.isGeneratedOutline));
        }
      } catch (error) {
        console.error('加载大纲文件失败:', error);
        setOutlineFiles([]);
      } finally {
        setLoading(false);
      }
    };

    loadOutlineFiles();
  }, [isForRules]);

  const isItemSelected = (id: string, type: string) => {
    return selectedItems.some(item => item.id === id && item.type === type);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center p-4">
        <div className="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full"></div>
        <span className="ml-2">加载中...</span>
      </div>
    );
  }

  if (outlineFiles.length === 0) {
    const emptyMessage = isForRules 
      ? '没有找到大纲规则文件' 
      : '没有找到生成的大纲文件';
    
    return (
      <div className="text-center p-4 text-muted-foreground">
        {emptyMessage}
      </div>
    );
  }

  const getItemType = () => isForRules ? 'outline-rule-file' : 'outline-file';
  const getItemIdPrefix = () => isForRules ? 'rule-file-' : 'outline-file-';

  return (
    <div className="space-y-4">
      <div className="font-medium">
        {isForRules ? '选择大纲规则文件' : '选择生成的大纲文件'}
      </div>
      <ScrollArea className="max-h-[300px] p-2 border rounded-md">
        <div className="space-y-2">
          {outlineFiles.map((file) => (
            <div key={file.id} className="flex items-center space-x-2 py-2 border-b last:border-b-0">
              <Checkbox 
                id={`${getItemIdPrefix()}${file.id}`}
                checked={isItemSelected(`${getItemIdPrefix()}${file.id}`, getItemType())}
                onCheckedChange={() => onItemSelection(
                  `${getItemIdPrefix()}${file.id}`, 
                  getItemType(),
                  file.name
                )}
              />
              <label 
                htmlFor={`${getItemIdPrefix()}${file.id}`} 
                className="text-sm cursor-pointer flex-1"
              >
                {file.name}
              </label>
              <span className="text-xs text-muted-foreground">
                {new Date(file.createdAt).toLocaleDateString()}
              </span>
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
};

export default OutlineFilesSelector;
