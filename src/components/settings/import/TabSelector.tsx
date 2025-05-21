
import React from 'react';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Book, Database } from 'lucide-react';
import { ImportContextType } from './types';

interface TabSelectorProps {
  activeTab: 'novels' | 'knowledgeBase';
  setActiveTab: (tab: 'novels' | 'knowledgeBase') => void;
  targetContext: ImportContextType;
}

const TabSelector = ({ activeTab, setActiveTab, targetContext }: TabSelectorProps) => {
  return (
    <Tabs 
      value={activeTab} 
      onValueChange={(value) => setActiveTab(value as 'novels' | 'knowledgeBase')}
      className="w-full"
    >
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="novels" className="flex items-center gap-2">
          <Book className="h-4 w-4" />
          小说库
        </TabsTrigger>
        <TabsTrigger 
          value="knowledgeBase" 
          className="flex items-center gap-2"
          disabled={targetContext !== 'tagsContext'}
        >
          <Database className="h-4 w-4" />
          知识库
        </TabsTrigger>
      </TabsList>
    </Tabs>
  );
};

export default TabSelector;
