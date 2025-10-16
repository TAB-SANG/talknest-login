
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Plus, Edit, Trash2, Zap } from 'lucide-react';
import { toast } from 'sonner';

interface QuickAction {
  id: string;
  name: string;
  prompt: string;
}

interface QuickActionPanelProps {
  onSelectAction: (actionName: string, hiddenPrompt: string) => void;
}

const QuickActionPanel: React.FC<QuickActionPanelProps> = ({ onSelectAction }) => {
  const [actions, setActions] = useState<QuickAction[]>([]);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingAction, setEditingAction] = useState<QuickAction | null>(null);
  const [actionName, setActionName] = useState('');
  const [actionPrompt, setActionPrompt] = useState('');

  // 初始化默认快捷键
  useEffect(() => {
    const savedActions = localStorage.getItem('polish-quick-actions');
    if (savedActions) {
      setActions(JSON.parse(savedActions));
    } else {
      // 设置默认快捷键
      const defaultActions: QuickAction[] = [
        {
          id: '1',
          name: '提升文学性',
          prompt: '请提升这段文字的文学性，增强表达的优美性和艺术性，使用更丰富的修辞手法和词汇。'
        },
        {
          id: '2',
          name: '增强情感表达',
          prompt: '请增强文字中的情感表达，让读者能更深切地感受到人物的内心世界和情感变化。'
        },
        {
          id: '3',
          name: '优化节奏感',
          prompt: '请优化文字的节奏感，调整句子长短搭配，让阅读更有韵律感和流畅性。'
        },
        {
          id: '4',
          name: '去AI化',
          prompt: `对小说原文进行去AI化润色，保留原剧情、角色和事件，优化语言表达：

1. 结构自然化：用场景描写、疑问句或内心独白替换刻板开头，段落间用隐喻或细节衔接

2. 语言人性化：确保主动语态为主，融入俚语成语，添加感官细节和情感化表达，使用口语化词汇

3. 段落优化：控制段落长度，长短句交错，随机插入括号补充细节

4. 反AI检测：替换AI高频词，加入轻微语法容错，避免过于严密的逻辑叙述

5. 风格匹配：语言贴合角色性格与故事背景，融入环境文化细节，保留人性化缺陷

确保润色后文本自然、情感丰富且不易被检测为AI创作。`
        }
      ];
      setActions(defaultActions);
      localStorage.setItem('polish-quick-actions', JSON.stringify(defaultActions));
    }
  }, []);

  // 保存快捷键到本地存储
  const saveActions = (newActions: QuickAction[]) => {
    setActions(newActions);
    localStorage.setItem('polish-quick-actions', JSON.stringify(newActions));
  };

  // 打开编辑对话框
  const openEditDialog = (action?: QuickAction) => {
    if (action) {
      setEditingAction(action);
      setActionName(action.name);
      setActionPrompt(action.prompt);
    } else {
      setEditingAction(null);
      setActionName('');
      setActionPrompt('');
    }
    setIsEditDialogOpen(true);
  };

  // 保存快捷键
  const saveAction = () => {
    if (!actionName.trim()) {
      toast.error('请输入快捷键名称');
      return;
    }
    if (!actionPrompt.trim()) {
      toast.error('请输入提示词内容');
      return;
    }

    if (editingAction) {
      // 编辑现有快捷键
      const newActions = actions.map(action =>
        action.id === editingAction.id
          ? { ...action, name: actionName, prompt: actionPrompt }
          : action
      );
      saveActions(newActions);
      toast.success('快捷键更新成功');
    } else {
      // 添加新快捷键
      const newAction: QuickAction = {
        id: Date.now().toString(),
        name: actionName,
        prompt: actionPrompt
      };
      saveActions([...actions, newAction]);
      toast.success('快捷键添加成功');
    }

    setIsEditDialogOpen(false);
    setActionName('');
    setActionPrompt('');
    setEditingAction(null);
  };

  // 删除快捷键
  const deleteAction = (id: string) => {
    const newActions = actions.filter(action => action.id !== id);
    saveActions(newActions);
    toast.success('快捷键删除成功');
  };

  // 使用快捷键 - 传递名称和隐藏的提示词
  const useAction = (action: QuickAction) => {
    onSelectAction(action.name, action.prompt);
    toast.success(`已应用「${action.name}」`);
  };

  return (
    <>
      <Card className="w-80 h-fit">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-yellow-500" />
              润色快捷键
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => openEditDialog()}
              className="h-7 w-7 p-0"
            >
              <Plus className="h-3 w-3" />
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {actions.length === 0 ? (
            <div className="text-center text-sm text-gray-500 py-4">
              暂无快捷键，点击右上角添加
            </div>
          ) : (
            actions.map((action) => (
              <div key={action.id} className="group">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => useAction(action)}
                  className="w-full justify-between text-left h-auto py-2 px-3"
                >
                  <span className="text-sm">{action.name}</span>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={(e) => {
                        e.stopPropagation();
                        openEditDialog(action);
                      }}
                      className="h-6 w-6 p-0 hover:bg-blue-100"
                    >
                      <Edit className="h-3 w-3" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteAction(action.id);
                      }}
                      className="h-6 w-6 p-0 hover:bg-red-100"
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </Button>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingAction ? '编辑快捷键' : '添加快捷键'}
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">快捷键名称</label>
              <Input
                placeholder="例如：提升文学性"
                value={actionName}
                onChange={(e) => setActionName(e.target.value)}
              />
              <div className="text-xs text-gray-500">
                这个名称会显示在润色要求框中
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">内置提示词（保密）</label>
              <Textarea
                placeholder="请输入发送给AI的具体提示词内容..."
                value={actionPrompt}
                onChange={(e) => setActionPrompt(e.target.value)}
                rows={6}
                className="resize-none"
              />
              <div className="text-xs text-gray-500">
                🔒 此提示词将保密发送给AI，用户只会看到快捷键名称
              </div>
            </div>
          </div>
          
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsEditDialogOpen(false)}
            >
              取消
            </Button>
            <Button
              onClick={saveAction}
              className="bg-purple-600 hover:bg-purple-700"
            >
              {editingAction ? '更新' : '添加'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default QuickActionPanel;
