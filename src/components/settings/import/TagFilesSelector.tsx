
import React from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ImportedItem } from './types';
import { TagDimensionsFileService } from '@/services/TagDimensionsFileService';

interface TagFile {
  id: string;
  name: string;
  content: string;
  createdAt: string;
  tags: string[];
}

interface TagFilesSelectorProps {
  selectedItems: ImportedItem[];
  onItemSelection: (id: string, type: string, label: string) => void;
}

const TagFilesSelector: React.FC<TagFilesSelectorProps> = ({
  selectedItems,
  onItemSelection
}) => {
  const [tagFiles, setTagFiles] = React.useState<TagFile[]>([]);

  React.useEffect(() => {
    // 使用 TagDimensionsFileService 加载文件，确保一致性
    const loadTagFiles = () => {
      try {
        const files = TagDimensionsFileService.getAllFiles();
        console.log('加载的标签维度文件:', files);
        setTagFiles(files);
      } catch (error) {
        console.error('加载标签维度文件失败:', error);
        setTagFiles([]);
      }
    };

    loadTagFiles();
  }, []);

  const isItemSelected = (id: string, type: string) => {
    return selectedItems.some(item => item.id === id && item.type === type);
  };

  if (tagFiles.length === 0) {
    return (
      <div className="text-center p-4 text-muted-foreground">
        没有找到标签维度文件
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="font-medium">选择标签维度文件 ({tagFiles.length} 个文件)</div>
      <ScrollArea className="max-h-[300px] p-2 border rounded-md">
        <div className="space-y-2">
          {tagFiles.map((file) => (
            <div key={file.id} className="flex items-center space-x-2 py-2 border-b last:border-b-0">
              <Checkbox 
                id={`tagfile-${file.id}`}
                checked={isItemSelected(`tagfile-${file.id}`, "tagfile")}
                onCheckedChange={() => onItemSelection(
                  `tagfile-${file.id}`, 
                  "tagfile",
                  file.name
                )}
              />
              <label 
                htmlFor={`tagfile-${file.id}`} 
                className="text-sm cursor-pointer flex-1"
              >
                <div className="font-medium">{file.name}</div>
                <div className="text-xs text-muted-foreground">
                  {new Date(file.createdAt).toLocaleDateString()} | {file.tags?.length || 0} 个标签
                </div>
              </label>
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
};

export default TagFilesSelector;
