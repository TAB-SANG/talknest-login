
import React from 'react';
import { ImportContextType } from '../types';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface TabSelectorProps {
  targetContext: ImportContextType;
  onSourceChange: (type: 'file' | 'novel' | 'knowledge') => void;
  sourceType: 'file' | 'novel' | 'knowledge';
}

const TabSelector = ({ targetContext, onSourceChange, sourceType }: TabSelectorProps) => {
  // 根据不同的上下文显示不同的选项卡
  const renderTabs = () => {
    switch (targetContext) {
      case 'tagsContext':
        return (
          <>
            <TabsTrigger value="knowledge">知识库</TabsTrigger>
            <TabsTrigger value="file">标签文件</TabsTrigger>
          </>
        );
      case 'outlineContext':
        return (
          <>
            <TabsTrigger value="knowledge">大纲规则</TabsTrigger>
          </>
        );
      default:
        return (
          <>
            <TabsTrigger value="novel">小说</TabsTrigger>
            <TabsTrigger value="file">本地文件</TabsTrigger>
          </>
        );
    }
  };

  return (
    <Tabs 
      defaultValue={sourceType} 
      className="w-full"
      onValueChange={(value) => {
        if (value === 'knowledge' || value === 'file' || value === 'novel') {
          onSourceChange(value);
        }
      }}
    >
      <TabsList className="grid w-full grid-cols-2">
        {renderTabs()}
      </TabsList>
    </Tabs>
  );
};

export default TabSelector;
