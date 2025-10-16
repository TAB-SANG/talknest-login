import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Bug } from 'lucide-react';
import { PromptDebugDialog } from '@/components/debug/PromptDebugDialog';
import { PromptFormatter } from '@/utils/promptFormatter';
import { ContextLabel, DebugInfo } from '@/types/settings';

interface DebugButtonProps {
  aiFunction: string;
  systemPrompt: string;
  contexts: Array<{ label: ContextLabel; content: string; priority?: number }>;
  userPrompt: string;
  onGenerate?: () => void;
  disabled?: boolean;
}

export function DebugButton({
  aiFunction,
  systemPrompt,
  contexts,
  userPrompt,
  onGenerate,
  disabled = false
}: DebugButtonProps) {
  const [debugDialogOpen, setDebugDialogOpen] = useState(false);
  const [debugInfo, setDebugInfo] = useState<DebugInfo | null>(null);

  const handleDebugClick = () => {
    // 格式化提示词
    const formattedPrompt = PromptFormatter.formatPrompt(
      systemPrompt,
      contexts,
      userPrompt,
      aiFunction
    );

    // 创建调试信息
    const debug = PromptFormatter.createDebugInfo(formattedPrompt, aiFunction);
    setDebugInfo(debug);
    setDebugDialogOpen(true);
  };

  const handleResend = () => {
    setDebugDialogOpen(false);
    if (onGenerate) {
      onGenerate();
    }
  };

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={handleDebugClick}
        disabled={disabled}
        className="flex items-center gap-1"
      >
        <Bug className="h-3 w-3" />
        调试
      </Button>

      <PromptDebugDialog
        open={debugDialogOpen}
        onOpenChange={setDebugDialogOpen}
        debugInfo={debugInfo}
        onResend={onGenerate ? handleResend : undefined}
      />
    </>
  );
}