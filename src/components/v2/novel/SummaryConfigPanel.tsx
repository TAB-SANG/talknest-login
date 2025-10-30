/**
 * 摘要专用配置面板
 * 显示在FullScreenGenerationDialog左侧
 */

import { Info } from 'lucide-react';

export function SummaryConfigPanel() {
  return (
    <div className="space-y-4">
      <h3 className="font-semibold text-sm">生成配置</h3>
      
      {/* 摘要生成策略说明 */}
      <div className="rounded-lg border p-3 bg-primary/5 border-primary/20">
        <h4 className="font-medium text-xs mb-2 text-primary flex items-center gap-1">
          <Info className="w-3 h-3" />
          摘要生成策略
        </h4>
        <div className="text-xs space-y-1">
          <p>• 生成方式：<span className="font-medium">批量生成</span></p>
          <p>• 每章字数：<span className="font-medium">100-300</span>字</p>
          <p>• 每批章节数：<span className="font-medium">10</span>章</p>
          <p>• 最大章节数：<span className="font-medium">1000</span>章</p>
        </div>
        <div className="mt-2 pt-2 border-t border-primary/10">
          <p className="text-xs text-muted-foreground">
            💡 系统将根据您选择的章节数量，自动分批生成摘要（每批10章）
          </p>
        </div>
      </div>

      {/* 温馨提示 */}
      <div className="rounded-lg border p-3 bg-amber-500/5 border-amber-500/20">
        <h4 className="font-medium text-xs mb-1 text-amber-700">温馨提示</h4>
        <p className="text-xs text-muted-foreground">
          请在右侧上下文选择区域选择需要摘要的小说章节，系统将自动计算批次数量
        </p>
      </div>
    </div>
  );
}
