import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Sparkles, Copy, RefreshCw } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

interface PolishPanelProps {
  novelId: string;
  currentChapterId?: string;
}

export const PolishPanel: React.FC<PolishPanelProps> = ({ novelId, currentChapterId }) => {
  const [inputText, setInputText] = useState('');
  const [polishedText, setPolishedText] = useState('');
  const [isPolishing, setIsPolishing] = useState(false);
  const [polishOptions, setPolishOptions] = useState({
    grammar: true,
    style: true,
    fluency: true,
    vocabulary: false,
    structure: false
  });

  const polishOptionLabels = {
    grammar: '语法修正',
    style: '文风优化',
    fluency: '流畅度',
    vocabulary: '词汇丰富',
    structure: '结构调整'
  };

  const handlePolish = async () => {
    if (!inputText.trim()) return;
    
    setIsPolishing(true);
    // TODO: 调用AI润色
    setTimeout(() => {
      const selectedOptions = Object.entries(polishOptions)
        .filter(([_, enabled]) => enabled)
        .map(([key, _]) => polishOptionLabels[key as keyof typeof polishOptionLabels])
        .join('、');
      
      setPolishedText(`润色结果（已应用：${selectedOptions}）：\n\n${inputText}\n\n→ 润色后内容...`);
      setIsPolishing(false);
    }, 2500);
  };

  const handleCopyResult = () => {
    navigator.clipboard.writeText(polishedText);
  };

  const handleOptionChange = (option: keyof typeof polishOptions, checked: boolean) => {
    setPolishOptions(prev => ({
      ...prev,
      [option]: checked
    }));
  };

  return (
    <Card className="h-full">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm flex items-center gap-2">
          <Sparkles className="w-4 h-4" />
          文本润色
        </CardTitle>
      </CardHeader>
      <CardContent className="p-2 pt-0 h-[calc(100%-4rem)] flex flex-col gap-2">
        <div className="grid grid-cols-2 gap-1 text-xs">
          {Object.entries(polishOptions).map(([key, enabled]) => (
            <div key={key} className="flex items-center space-x-1">
              <Checkbox
                id={key}
                checked={enabled}
                onCheckedChange={(checked) => handleOptionChange(key as keyof typeof polishOptions, !!checked)}
                className="h-3 w-3"
              />
              <label htmlFor={key} className="text-xs cursor-pointer">
                {polishOptionLabels[key as keyof typeof polishOptionLabels]}
              </label>
            </div>
          ))}
        </div>

        <Textarea
          placeholder="输入要润色的文本..."
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          className="h-20 text-xs resize-none"
        />

        <Button
          size="sm"
          onClick={handlePolish}
          disabled={!inputText.trim() || isPolishing}
          className="h-6 text-xs"
        >
          <Sparkles className="w-3 h-3 mr-1" />
          {isPolishing ? '润色中...' : '开始润色'}
        </Button>

        <div className="flex-1 flex flex-col">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-muted-foreground">润色结果</span>
            {polishedText && (
              <Button
                size="sm"
                variant="outline"
                onClick={handleCopyResult}
                className="h-5 px-2 text-xs"
              >
                <Copy className="w-3 h-3" />
              </Button>
            )}
          </div>
          <ScrollArea className="flex-1 border rounded">
            <div className="p-2 text-xs leading-relaxed">
              {polishedText || (
                <div className="text-center text-muted-foreground py-4">
                  选择润色选项并输入文本后开始润色
                </div>
              )}
            </div>
          </ScrollArea>
        </div>
      </CardContent>
    </Card>
  );
};