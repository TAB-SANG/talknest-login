import React from 'react';
import { createPortal } from 'react-dom';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useApi } from '@/contexts/ApiContext';

// 全局AI等待遮罩（仅在写作任务时显示）
const GlobalAiOverlay: React.FC = () => {
  const { isProcessing, currentAiTask, cancelCurrentRequest } = useApi();
  const [dismissed, setDismissed] = React.useState(false);
  React.useEffect(() => {
    if (!isProcessing) setDismissed(false);
  }, [isProcessing]);

  if (!(isProcessing && currentAiTask === 'writing') || dismissed) return null;

  return createPortal(
    <div className="fixed inset-0 z-[10000] bg-background/40 flex items-center justify-center">
      <div className="bg-card text-foreground border rounded-xl shadow-2xl p-6 w-[90%] max-w-sm card-3d animate-enter">
        <div className="flex items-center gap-4">
          <div className="shrink-0">
            <div className="w-12 h-12 rounded-full border border-primary/30 grid place-items-center bg-primary/5">
              <Loader2 className="h-6 w-6 text-primary animate-spin" />
            </div>
          </div>
          <div className="space-y-1">
            <p className="text-base font-semibold">深度思考模型正在推理中…</p>
            <p className="text-sm text-muted-foreground">该模型进行多步推理，通常需要 2–8 分钟。可关闭提示在后台继续。</p>
          </div>
        </div>

        {(
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setDismissed(true)}>
              在后台继续
            </Button>
            {cancelCurrentRequest && (
              <Button variant="outline" size="sm" onClick={cancelCurrentRequest}>
                取消生成
              </Button>
            )}
          </div>
        )}

      </div>
    </div>,
    document.body
  );
};

export default GlobalAiOverlay;
