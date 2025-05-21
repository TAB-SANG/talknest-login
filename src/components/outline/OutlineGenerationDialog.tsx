
import React from 'react';
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter 
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Loader2, Check } from 'lucide-react';
import { OutlineRule } from '@/types/outline';

interface OutlineGenerationDialogProps {
  isOpen: boolean;
  isGenerating: boolean;
  rules: OutlineRule[];
  selectedRules: OutlineRule[];
  onToggleRule: (rule: OutlineRule) => void;
  onGenerate: () => Promise<void>;
  onCancel: () => void;
}

const OutlineGenerationDialog: React.FC<OutlineGenerationDialogProps> = ({
  isOpen,
  isGenerating,
  rules,
  selectedRules,
  onToggleRule,
  onGenerate,
  onCancel
}) => {
  return (
    <Dialog open={isOpen} onOpenChange={onCancel}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>选择要使用的规则</DialogTitle>
        </DialogHeader>
        <div className="py-4">
          <ScrollArea className="h-[300px] pr-4">
            {rules.map((rule, index) => (
              <div key={index} className="flex items-start space-x-2 py-2 border-b last:border-b-0">
                <Checkbox 
                  id={`rule-${index}`}
                  checked={selectedRules.some(r => r.rule_name === rule.rule_name)}
                  onCheckedChange={() => onToggleRule(rule)}
                />
                <div className="grid gap-1.5 leading-none">
                  <label
                    htmlFor={`rule-${index}`}
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    {rule.rule_name}
                  </label>
                  <p className="text-xs text-muted-foreground">
                    {rule.explanation}
                  </p>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {rule.parameters.map((param, i) => (
                      <span key={i} className="inline-block px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-md text-xs">
                        {param}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </ScrollArea>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onCancel}>
            取消
          </Button>
          <Button 
            onClick={onGenerate} 
            disabled={isGenerating || selectedRules.length === 0}
          >
            {isGenerating ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Check className="mr-2 h-4 w-4" />
            )}
            生成大纲
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default OutlineGenerationDialog;
