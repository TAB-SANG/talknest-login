
import React from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { ImportedItem } from './types';
import { OutlineRule } from '@/types/outline';

interface OutlineRulesListProps {
  outlineRules: OutlineRule[];
  selectedItems: ImportedItem[];
  onItemSelection: (id: string, type: string, label: string) => void;
  isLoading: boolean;
}

const OutlineRulesList = ({ 
  outlineRules, 
  selectedItems, 
  onItemSelection,
  isLoading 
}: OutlineRulesListProps) => {
  const isItemSelected = (id: string, type: string) => {
    return selectedItems.some(item => item.id === id && item.type === type);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center p-4">
        <div className="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full"></div>
        <span className="ml-2">加载中...</span>
      </div>
    );
  }

  if (outlineRules.length === 0) {
    return (
      <div className="text-center p-4 text-muted-foreground">
        没有找到大纲规则
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="font-medium">选择大纲规则</div>
      <div className="grid gap-2 max-h-[300px] overflow-y-auto p-2 border rounded-md">
        {outlineRules.map((rule, index) => (
          <div key={`rule-${index}`} className="flex items-center space-x-2 py-2 border-b last:border-b-0">
            <Checkbox 
              id={`rule-${index}`} 
              checked={isItemSelected(`rule-${index}`, "outline-rule")}
              onCheckedChange={() => onItemSelection(
                `rule-${index}`, 
                "outline-rule",
                `${rule.rule_name}`
              )}
            />
            <label 
              htmlFor={`rule-${index}`} 
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer flex-1"
            >
              {rule.rule_name}
              <div className="text-xs text-muted-foreground mt-1">
                {rule.explanation}
              </div>
            </label>
          </div>
        ))}
      </div>
    </div>
  );
};

export default OutlineRulesList;
