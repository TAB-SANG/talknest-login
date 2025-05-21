
import React, { useState } from 'react';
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
import { Loader2, Check, ArrowRight } from 'lucide-react';
import { OutlineRule } from '@/types/outline';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface EnhancedGenerationDialogProps {
  isOpen: boolean;
  isGenerating: boolean;
  rules: OutlineRule[];
  selectedRules: OutlineRule[];
  generatedOutline: string;
  onToggleRule: (rule: OutlineRule) => void;
  onGenerate: (prompt: string) => Promise<void>;
  onClose: () => void;
  onSaveOutline: (title: string, content: string) => Promise<void>;
}

const EnhancedGenerationDialog: React.FC<EnhancedGenerationDialogProps> = ({
  isOpen,
  isGenerating,
  rules,
  selectedRules,
  generatedOutline,
  onToggleRule,
  onGenerate,
  onClose,
  onSaveOutline
}) => {
  const [customPrompt, setCustomPrompt] = useState('');
  const [outlineTitle, setOutlineTitle] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('rules');

  const handleGenerate = async () => {
    await onGenerate(customPrompt);
    setActiveTab('result');
  };

  const handleSave = async () => {
    if (!generatedOutline) {
      return;
    }
    
    if (!outlineTitle.trim()) {
      setOutlineTitle(`大纲-${new Date().toLocaleString('zh-CN', { 
        year: 'numeric', 
        month: '2-digit', 
        day: '2-digit', 
        hour: '2-digit', 
        minute: '2-digit' 
      })}`);
    }
    
    setIsSaving(true);
    try {
      await onSaveOutline(outlineTitle, generatedOutline);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[700px]">
        <DialogHeader>
          <DialogTitle>大纲生成</DialogTitle>
        </DialogHeader>
        
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid grid-cols-2">
            <TabsTrigger value="rules">选择规则</TabsTrigger>
            <TabsTrigger value="result" disabled={!generatedOutline && !isGenerating}>生成结果</TabsTrigger>
          </TabsList>
          
          <TabsContent value="rules" className="space-y-4">
            <div className="py-2">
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
            
            <div className="space-y-2">
              <Label htmlFor="customPrompt">自定义提示词（可选）</Label>
              <Textarea
                id="customPrompt"
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                placeholder="输入额外的提示信息，帮助生成更符合需要的大纲..."
                rows={3}
              />
            </div>
            
            <DialogFooter>
              <Button variant="outline" onClick={onClose}>
                取消
              </Button>
              <Button 
                onClick={handleGenerate} 
                disabled={isGenerating || selectedRules.length === 0}
              >
                {isGenerating ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <ArrowRight className="mr-2 h-4 w-4" />
                )}
                生成大纲
              </Button>
            </DialogFooter>
          </TabsContent>
          
          <TabsContent value="result" className="space-y-4">
            {isGenerating ? (
              <div className="flex flex-col items-center justify-center py-10">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="mt-4 text-center text-muted-foreground">
                  正在根据选定的规则生成大纲，请稍候...
                </p>
              </div>
            ) : (
              <>
                <div className="space-y-2">
                  <Label htmlFor="outlineTitle">大纲标题</Label>
                  <Input
                    id="outlineTitle"
                    value={outlineTitle}
                    onChange={(e) => setOutlineTitle(e.target.value)}
                    placeholder="输入大纲标题"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="generatedOutline">生成的大纲</Label>
                  <ScrollArea className="h-[350px] border rounded-md p-4">
                    <div className="whitespace-pre-wrap">
                      {generatedOutline || "大纲生成失败，请重试。"}
                    </div>
                  </ScrollArea>
                </div>
                
                <DialogFooter>
                  <Button variant="outline" onClick={() => setActiveTab('rules')}>
                    返回编辑
                  </Button>
                  <Button 
                    onClick={handleSave} 
                    disabled={!generatedOutline || isSaving}
                  >
                    {isSaving ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Check className="mr-2 h-4 w-4" />
                    )}
                    保存大纲
                  </Button>
                </DialogFooter>
              </>
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};

// Must add this import at the top
import { Input } from '@/components/ui/input';

export default EnhancedGenerationDialog;
