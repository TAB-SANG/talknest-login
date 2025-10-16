import React from 'react';
import { Loader2, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useApi } from '@/contexts/ApiContext';

// 非阻塞的全局浮动状态卡片，用于显示“正在生成中”
const AiStatusCard: React.FC = () => {
  const { isProcessing, currentAiTask, cancelCurrentRequest } = useApi();
  const [dismissed, setDismissed] = React.useState(false);

  React.useEffect(() => {
    if (!isProcessing) setDismissed(false);
  }, [isProcessing]);

  if (!(isProcessing && currentAiTask === 'writing') || dismissed) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[10000]">
      <div className="bg-card text-foreground border rounded-xl shadow-2xl p-4 w-[320px] card-3d">
        <div className="flex items-start gap-3">
          <div className="shrink-0">
            <div className="w-10 h-10 rounded-full border border-primary/30 grid place-items-center bg-primary/5">
              <Loader2 className="h-5 w-5 text-primary animate-spin" />
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium">正在生成中…</p>
            <p className="text-xs text-muted-foreground mt-1 truncate">AI 正在深度推理，通常需要 2–8 分钟，可在后台继续。</p>
            <div className="mt-3 flex justify-end gap-2">
              <Button variant="secondary" size="sm" onClick={() => setDismissed(true)}>
                在后台继续
              </Button>
              {cancelCurrentRequest && (
                <Button variant="outline" size="sm" onClick={cancelCurrentRequest}>
                  <XCircle className="h-4 w-4 mr-1" /> 取消
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AiStatusCard;
