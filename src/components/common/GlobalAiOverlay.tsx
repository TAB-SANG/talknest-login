import React from 'react';
import { createPortal } from 'react-dom';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useApi } from '@/contexts/ApiContext';

// 全局AI等待遮罩（仅在写作任务时显示）
const GlobalAiOverlay: React.FC = () => {
  const { isProcessing, currentAiTask, cancelCurrentRequest } = useApi();

  if (!(isProcessing && currentAiTask === 'writing')) return null;

  return createPortal(
    <div className="fixed inset-0 z-[10000] bg-background/80 backdrop-blur-sm flex items-center justify-center">
      <div className="bg-card text-foreground border rounded-xl shadow-2xl p-6 w-[90%] max-w-sm card-3d">
        <div className="flex items-center gap-4">
          <div className="shrink-0">
            <div className="w-12 h-12 rounded-full border border-primary/30 grid place-items-center bg-primary/5">
              <Loader2 className="h-6 w-6 text-primary animate-spin" />
            </div>
          </div>
          <div className="space-y-1">
            <p className="text-base font-semibold">AI正在创作中…</p>
            <p className="text-sm text-muted-foreground">通常需要 1-4 分钟，请耐心等待，勿频繁重复提交。</p>
          </div>
        </div>

        {cancelCurrentRequest && (
          <div className="mt-4 flex justify-end">
            <Button variant="outline" size="sm" onClick={cancelCurrentRequest}>
              取消生成
            </Button>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};

export default GlobalAiOverlay;
