
import React from 'react';
import { Button } from '@/components/ui/button';
import { ImportContextType } from './types';

interface TabSelectorProps {
  activeTab: 'novels' | 'knowledgeBase';
  setActiveTab: (tab: 'novels' | 'knowledgeBase') => void;
  targetContext: ImportContextType;
}

const TabSelector = ({ activeTab, setActiveTab, targetContext }: TabSelectorProps) => {
  return (
    <div className="grid grid-cols-2 gap-2">
      <Button
        variant={activeTab === 'novels' ? 'default' : 'outline'}
        onClick={() => setActiveTab('novels')}
      >
        小说库
      </Button>
      {targetContext === 'tagsContext' && (
        <Button
          variant={activeTab === 'knowledgeBase' ? 'default' : 'outline'}
          onClick={() => setActiveTab('knowledgeBase')}
        >
          标签维度知识库
        </Button>
      )}
    </div>
  );
};

export default TabSelector;
