import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Copy, Wand2, BookOpen } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

interface ImitationPanelProps {
  novelId: string;
  currentChapterId?: string;
}

export const ImitationPanel: React.FC<ImitationPanelProps> = ({ novelId, currentChapterId }) => {
  const [selectedStyle, setSelectedStyle] = useState('');
  const [referenceText, setReferenceText] = useState('');
  const [imitationResult, setImitationResult] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const styleOptions = [
    { value: 'classical', label: '古典文学' },
    { value: 'modern', label: '现代小说' },
    { value: 'fantasy', label: '玄幻仙侠' },
    { value: 'urban', label: '都市言情' },
    { value: 'historical', label: '历史穿越' },
    { value: 'scifi', label: '科幻未来' }
  ];

  const handleImitate = async () => {
    if (!referenceText.trim()) return;
    
    setIsGenerating(true);
    // TODO: 调用AI仿写
    setTimeout(() => {
      setImitationResult(`仿写结果（${styleOptions.find(s => s.value === selectedStyle)?.label || '默认'}风格）：\n\n${referenceText}\n\n→ 仿写后内容...`);
      setIsGenerating(false);
    }, 3000);
  };

  const handleCopyResult = () => {
    navigator.clipboard.writeText(imitationResult);
  };

  return (
    <Card className="h-full">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm flex items-center gap-2">
          <BookOpen className="w-4 h-4" />
          文本仿写
        </CardTitle>
      </CardHeader>
      <CardContent className="p-2 pt-0 h-[calc(100%-4rem)] flex flex-col gap-2">
        <Select value={selectedStyle} onValueChange={setSelectedStyle}>
          <SelectTrigger className="h-6 text-xs">
            <SelectValue placeholder="选择仿写风格" />
          </SelectTrigger>
          <SelectContent>
            {styleOptions.map(option => (
              <SelectItem key={option.value} value={option.value} className="text-xs">
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Textarea
          placeholder="输入要仿写的原文..."
          value={referenceText}
          onChange={(e) => setReferenceText(e.target.value)}
          className="h-20 text-xs resize-none"
        />

        <Button
          size="sm"
          onClick={handleImitate}
          disabled={!referenceText.trim() || isGenerating}
          className="h-6 text-xs"
        >
          <Wand2 className="w-3 h-3 mr-1" />
          {isGenerating ? '仿写中...' : '开始仿写'}
        </Button>

        <div className="flex-1 flex flex-col">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-muted-foreground">仿写结果</span>
            {imitationResult && (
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
              {imitationResult || (
                <div className="text-center text-muted-foreground py-4">
                  选择风格并输入原文后开始仿写
                </div>
              )}
            </div>
          </ScrollArea>
        </div>
      </CardContent>
    </Card>
  );
};