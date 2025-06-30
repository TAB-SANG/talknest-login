
import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';

interface UserGuideDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const UserGuideDialog = ({ open, onOpenChange }: UserGuideDialogProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-center">
            神作助手使用说明书
          </DialogTitle>
        </DialogHeader>
        
        <ScrollArea className="h-[60vh] pr-4">
          <div className="space-y-6">
            {/* 设置库介绍 */}
            <section>
              <div className="flex items-center gap-2 mb-3">
                <Badge className="bg-blue-500 text-white">一</Badge>
                <h3 className="text-xl font-semibold">设置库介绍</h3>
              </div>
              <div className="space-y-2 text-sm text-muted-foreground ml-6">
                <p><strong>1.</strong> 设置库中有前缀提示词、上下文环境。</p>
                <p><strong>2.</strong> 我们传递给AI的共有三部分，从重要程度分别为前置提示词、（你输入的信息）、上下文环境。</p>
                <p><strong>3.</strong> 我们可以在前置提示词部分输入一些固定的格式要求、字数要求等等固定不变的需求。</p>
                <p><strong>4.</strong> 上下文环境中，标签的上下文环境就是全部标签，写作的上下文环境就是大纲、摘要、上一章内容，摘要的上下文环境可以是原来的摘要+新生成的章节，大纲的上下文环境可以是一些规则（比如每五章要擦边一次）。</p>
              </div>
            </section>

            <Separator />

            {/* 大纲库介绍 */}
            <section>
              <div className="flex items-center gap-2 mb-3">
                <Badge className="bg-green-500 text-white">二</Badge>
                <h3 className="text-xl font-semibold">大纲库介绍</h3>
              </div>
              <div className="space-y-2 text-sm text-muted-foreground ml-6">
                <p><strong>1.</strong> 上传大纲规则，方便导入到大纲上下文环境。</p>
                <p><strong>2.</strong> 根据前置提示词、你的要求、大纲上下文环境（大纲规则）生成大纲。</p>
                <p><strong>3.</strong> 保存到左侧之后，大纲文件是非常方便上传到写作上下文环境的。</p>
              </div>
            </section>

            <Separator />

            {/* 知识库介绍 */}
            <section>
              <div className="flex items-center gap-2 mb-3">
                <Badge className="bg-purple-500 text-white">三</Badge>
                <h3 className="text-xl font-semibold">知识库介绍</h3>
              </div>
              <div className="space-y-2 text-sm text-muted-foreground ml-6">
                <p><strong>1.</strong> 可以根据自己的需求上传一些其他小说用过的桥段、人物、剧情等。</p>
                <p><strong>2.</strong> 可以直接传到写作上下文环境，让AI选用这些桥段。</p>
                <p><strong>3.</strong> 我们保留了一个AI选择桥段的选项，但不一定用得上。</p>
              </div>
            </section>

            <Separator />

            {/* 小说库介绍 */}
            <section>
              <div className="flex items-center gap-2 mb-3">
                <Badge className="bg-orange-500 text-white">四</Badge>
                <h3 className="text-xl font-semibold">小说库介绍</h3>
              </div>
              <div className="space-y-2 text-sm text-muted-foreground ml-6">
                <p><strong>1.</strong> 保存小说章节。</p>
                <p><strong>2.</strong> 摘要AI的入口，可以一键生成摘要。</p>
              </div>
            </section>

            <Separator />

            {/* 云端文件介绍 */}
            <section>
              <div className="flex items-center gap-2 mb-3">
                <Badge className="bg-cyan-500 text-white">五</Badge>
                <h3 className="text-xl font-semibold">云端文件介绍</h3>
              </div>
              <div className="space-y-2 text-sm text-muted-foreground ml-6">
                <p><strong>1.</strong> 所有文件都可以在本页面上传到云端。</p>
                <p><strong>2.</strong> 所有文件都可以在云端文件页面加载到属于他的位置。</p>
              </div>
            </section>

            <Separator />

            {/* 主页面介绍 */}
            <section>
              <div className="flex items-center gap-2 mb-3">
                <Badge className="bg-red-500 text-white">六</Badge>
                <h3 className="text-xl font-semibold">主页面介绍</h3>
              </div>
              <div className="space-y-2 text-sm text-muted-foreground ml-6">
                <p><strong>1.</strong> 小说创作格式化写小说。</p>
                <p><strong>2.</strong> AI对话问问题，比较自由。</p>
                <p><strong>3.</strong> 对话完成之后可以直接保存到最新一章，根据需要更改。</p>
                <p><strong>4.</strong> 对话完成之后可以跳转润色，润色部分可以输入你的要求，也可以点击一键润色。</p>
              </div>
            </section>

            <Separator />

            {/* 个人中心介绍 */}
            <section>
              <div className="flex items-center gap-2 mb-3">
                <Badge className="bg-pink-500 text-white">七</Badge>
                <h3 className="text-xl font-semibold">个人中心介绍</h3>
              </div>
              <div className="space-y-2 text-sm text-muted-foreground ml-6">
                <p><strong>1.</strong> 包含了你的token消耗。</p>
                <p><strong>2.</strong> 包含了你的会员充值入口。</p>
                <p><strong>3.</strong> 包含了开发者团队的联系方式，有任何问题和需要都可以联系我们！我们本着有求必应的原则，尽量满足群体用户需求。</p>
              </div>
            </section>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};
