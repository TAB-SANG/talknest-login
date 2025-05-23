
import React from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ImportedItem } from './types';

interface TagFile {
  id: string;
  name: string;
  content: string;
  createdAt: string;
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
    // 从本地存储加载标签维度文件
    const loadTagFiles = () => {
      try {
        const storedFiles = localStorage.getItem('tagDimensionFiles');
        if (storedFiles) {
          const files = JSON.parse(storedFiles);
          setTagFiles(files);
        }
      } catch (error) {
        console.error('加载标签维度文件失败:', error);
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
      <div className="font-medium">选择标签维度文件</div>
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

export default TagFilesSelector;
