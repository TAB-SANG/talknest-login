
import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { X, Lightbulb, Settings, MessageSquare } from 'lucide-react';

interface AiFunctionTipDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  functionName: string;
}

const AiFunctionTipDialog: React.FC<AiFunctionTipDialogProps> = ({
  open,
  onOpenChange,
  functionName
}) => {
  const handleClose = () => {
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader className="relative">
          <DialogTitle className="flex items-center gap-2 text-lg font-semibold text-purple-600 pr-8">
            <Lightbulb className="h-5 w-5 text-amber-500" />
            {functionName}功能使用提示
          </DialogTitle>
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-0 top-0 h-6 w-6"
            onClick={handleClose}
          >
            <X className="h-4 w-4" />
          </Button>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <div className="mt-0.5">
                <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
              </div>
              <p className="text-sm text-amber-800 font-medium">
                本提示仅显示三次
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="mt-1">
                <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-xs font-semibold">
                  1
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-700 leading-relaxed">
                  <span className="font-medium text-blue-600">请确定你在使用功能前更新了前置提示词和上下文环境。</span>
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="mt-1">
                <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center text-green-600 text-xs font-semibold">
                  2
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-700 leading-relaxed">
                  <span className="font-medium text-green-600">前置提示词可以是一个格式的规定。</span>
                  例如我拿被子，AI会每次都给我倒加两勺白糖的咖啡，这就是规定，这个东西由于一直不需要改变，所以放在前置提示词，节省你的消费，提升你的效率。
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="mt-1">
                <div className="w-6 h-6 bg-purple-100 rounded-full flex items-center justify-center text-purple-600 text-xs font-semibold">
                  3
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-700 leading-relaxed">
                  <span className="font-medium text-purple-600">上下文环境就是语境，</span>
                  例如我让你帮我拿个衣服，我是一米八的男人就是一个默认的知识，你会给我拿一件一米八的男人穿的衣服。及时更新语境是你节省花费的必要行为，而不是每次都在聊天框输入一遍上下文环境浪费资源。
                </p>
              </div>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <Settings className="h-5 w-5 text-blue-500 mt-0.5" />
              <div>
                <p className="text-sm text-blue-800 font-medium mb-1">
                  在哪里设置？
                </p>
                <p className="text-xs text-blue-700">
                  前往【设置】页面可以配置前置提示词和上下文环境
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-4">
          <Button 
            onClick={handleClose}
            className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white shadow-md hover:shadow-lg transition-all"
          >
            我知道了
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AiFunctionTipDialog;
