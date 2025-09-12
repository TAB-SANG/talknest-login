import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollText, Edit3, Save, X, Wand2 } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

interface SummaryPanelProps {
  novelId: string;
  currentChapterId?: string;
}

export const SummaryPanel: React.FC<SummaryPanelProps> = ({ novelId, currentChapterId }) => {
  const [summary, setSummary] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editingSummary, setEditingSummary] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleEdit = () => {
    setEditingSummary(summary);
    setIsEditing(true);
  };

  const handleSave = () => {
    setSummary(editingSummary);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditingSummary('');
    setIsEditing(false);
  };

  const handleGenerateSummary = async () => {
    setIsGenerating(true);
    // TODO: 调用AI生成摘要
    setTimeout(() => {
      setSummary('这是一个关于主角成长的故事...\n\n本章主要内容：\n1. 主角遇到挑战\n2. 寻求解决方案\n3. 获得成长');
      setIsGenerating(false);
    }, 2000);
  };

  return (
    <Card className="h-full">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm flex items-center gap-2">
            <ScrollText className="w-4 h-4" />
            章节摘要
          </CardTitle>
          <div className="flex gap-1">
            <Button
              size="sm"
              variant="outline"
              onClick={handleGenerateSummary}
              disabled={isGenerating}
              className="h-6 px-2 text-xs"
            >
              <Wand2 className="w-3 h-3" />
              {isGenerating ? '生成中...' : 'AI生成'}
            </Button>
            {!isEditing ? (
              <Button
                size="sm"
                variant="outline"
                onClick={handleEdit}
                className="h-6 px-2 text-xs"
              >
                <Edit3 className="w-3 h-3" />
              </Button>
            ) : (
              <>
                <Button
                  size="sm"
                  onClick={handleSave}
                  className="h-6 px-2 text-xs"
                >
                  <Save className="w-3 h-3" />
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleCancel}
                  className="h-6 px-2 text-xs"
                >
                  <X className="w-3 h-3" />
                </Button>
              </>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-2 pt-0 h-[calc(100%-4rem)]">
        {isEditing ? (
          <Textarea
            value={editingSummary}
            onChange={(e) => setEditingSummary(e.target.value)}
            placeholder="输入章节摘要..."
            className="h-full text-xs resize-none"
          />
        ) : (
          <ScrollArea className="h-full">
            <div className="text-xs leading-relaxed">
              {summary || (
                <div className="text-center text-muted-foreground py-4">
                  暂无摘要，点击编辑或AI生成
                </div>
              )}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
};