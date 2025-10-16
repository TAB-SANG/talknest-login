
import React from 'react';
import { Button } from '@/components/ui/button';
import { ImportContextType } from './types';

interface ImportSourceSelectorProps {
  targetContext: ImportContextType;
  sourceType: string;
  onSourceChange: (sourceType: string) => void;
}

const ImportSourceSelector: React.FC<ImportSourceSelectorProps> = ({
  targetContext,
  sourceType,
  onSourceChange
}) => {
  const getSourceOptions = () => {
    switch (targetContext) {
      case 'tagsContext':
        return [
          { value: 'novel', label: '小说库' },
          { value: 'knowledge-entries', label: '知识库条目' }
        ];
      case 'writingContext':
        return [
          { value: 'novel', label: '小说库' },
          { value: 'tagFiles', label: '标签维度文件' },
          { value: 'outlineFiles', label: '大纲文件' },
          { value: 'chapterOutlineFiles', label: '章纲文件' }
        ];
      case 'summaryContext':
        return [
          { value: 'novel', label: '小说库' }
        ];
      case 'outlineContext':
        return [
          { value: 'outlineRules', label: '大纲规则库' },
          { value: 'outlineFiles', label: '大纲文件' },
          { value: 'outline-rule-files', label: '大纲规则文件' }
        ];
      default:
        return [
          { value: 'novel', label: '小说库' }
        ];
    }
  };

  const sourceOptions = getSourceOptions();

  if (sourceOptions.length <= 1) {
    return null;
  }

  return (
    <div className="space-y-2">
      <div className="text-sm font-medium">选择导入源</div>
      <div className="flex flex-wrap gap-2">
        {sourceOptions.map((option) => (
          <Button
            key={option.value}
            variant={sourceType === option.value ? "default" : "outline"}
            size="sm"
            onClick={() => onSourceChange(option.value)}
          >
            {option.label}
          </Button>
        ))}
      </div>
    </div>
  );
};

export default ImportSourceSelector;
