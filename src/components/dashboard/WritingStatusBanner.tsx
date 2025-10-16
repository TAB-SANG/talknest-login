import React from 'react';
import { Loader2, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useApi } from '@/contexts/ApiContext';

const WritingStatusBanner: React.FC = () => {
  const { isProcessing, currentAiTask, cancelCurrentRequest } = useApi();
  const [dismissed, setDismissed] = React.useState(false);

  React.useEffect(() => {
    if (!isProcessing) setDismissed(false);
  }, [isProcessing]);

  if (!(isProcessing && currentAiTask === 'writing') || dismissed) return null;

  return (
    <div className="sticky bottom-0 z-20 w-full px-4 py-3">
      <div className="bg-card/90 backdrop-blur border rounded-lg shadow-sm px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-primary/30 bg-primary/5 shrink-0">
            <Loader2 className="h-5 w-5 text-primary animate-spin" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-medium truncate">正在写作中…</p>
            <p className="text-xs text-muted-foreground truncate">深度推理进行中，通常需要 2–8 分钟，可在后台继续。</p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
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
  );
};

export default WritingStatusBanner;
