
import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ImportContextType } from './types';

interface ImportSourceSelectorProps {
  targetContext: ImportContextType;
  sourceType: string;
  onSourceChange: (source: string) => void;
}

const ImportSourceSelector: React.FC<ImportSourceSelectorProps> = ({
  targetContext,
  sourceType,
  onSourceChange
}) => {
  // 根据不同的AI类型返回不同的选项
  const getAvailableSources = () => {
    switch (targetContext) {
      case 'tagsContext':
        return [
          { value: 'novel', label: '小说库', description: '从小说库导入章节和摘要' },
          { value: 'knowledge-entries', label: '知识库条目', description: '从知识库导入单个标签条目' }
        ];
      case 'writingContext':
        return [
          { value: 'novel', label: '小说库', description: '从小说库导入章节和摘要' },
          { value: 'tagFiles', label: '标签维度文件', description: '从生成的标签维度文件导入' },
          { value: 'outlineFiles', label: '大纲文件', description: '从生成的大纲文件导入' }
        ];
      case 'summaryContext':
        return [
          { value: 'novel', label: '小说库', description: '从小说库导入章节和摘要' }
        ];
      case 'outlineContext':
        return [
          { value: 'outlineRules', label: '大纲规则', description: '从大纲库导入规则条目' }
        ];
      default:
        return [
          { value: 'novel', label: '小说库', description: '从小说库导入' }
        ];
    }
  };

  const availableSources = getAvailableSources();

  if (availableSources.length === 1) {
    // 如果只有一个选项，直接设置并返回空内容
    React.useEffect(() => {
      if (sourceType !== availableSources[0].value) {
        onSourceChange(availableSources[0].value);
      }
    }, [sourceType, onSourceChange]);

    return (
      <div className="text-sm text-muted-foreground mb-4">
        导入来源：{availableSources[0].label}
      </div>
    );
  }

  return (
    <Tabs value={sourceType} onValueChange={onSourceChange}>
      <TabsList className={`grid w-full grid-cols-${availableSources.length}`}>
        {availableSources.map(source => (
          <TabsTrigger key={source.value} value={source.value}>
            {source.label}
          </TabsTrigger>
        ))}
      </TabsList>
      
      {availableSources.map(source => (
        <TabsContent key={source.value} value={source.value} className="mt-4">
          <p className="text-sm text-muted-foreground">
            {source.description}
          </p>
        </TabsContent>
      ))}
    </Tabs>
  );
};

export default ImportSourceSelector;
