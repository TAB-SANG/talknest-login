import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { SimpleRule } from '@/types/simpleRule';
import { toast } from 'sonner';

interface SimpleRuleFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingRule: SimpleRule | null;
  onSuccess: (rule: SimpleRule) => void;
  type: 'outline' | 'detailed' | 'chapter';
}

const SimpleRuleForm = ({ 
  open, 
  onOpenChange, 
  editingRule, 
  onSuccess, 
  type 
}: SimpleRuleFormProps) => {
  const [formData, setFormData] = useState<Omit<SimpleRule, 'id' | 'createdAt'>>({
    name: '',
    content: '',
    type
  });

  // 获取类型相关的提示文本
  const getPlaceholders = () => {
    switch (type) {
      case 'outline':
        return {
          name: '例如：主角性格设定',
          content: '例如：主角性格要求鲜明独特，具有成长弧线，在故事中有明显的性格变化和发展...'
        };
      case 'detailed':
        return {
          name: '例如：对话与叙述比例',
          content: '例如：对话与叙述保持3:7的比例，重点场景对话可适当增加，注重人物性格展现...'
        };
      case 'chapter':
        return {
          name: '例如：章节长度要求',
          content: '例如：每章控制在2000-3000字，章节结尾要有悬念或转折，节奏要张弛有度...'
        };
      default:
        return {
          name: '规则名称',
          content: '详细描述这个规则的具体要求...'
        };
    }
  };

  const placeholders = getPlaceholders();

  // 监听编辑规则和对话框状态变化
  useEffect(() => {
    if (open) {
      if (editingRule) {
        setFormData({
          name: editingRule.name,
          content: editingRule.content,
          type: editingRule.type
        });
      } else {
        setFormData({
          name: '',
          content: '',
          type
        });
      }
    }
  }, [editingRule, open, type]);

  // 输入框变化处理
  const handleInputChange = (field: keyof typeof formData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // 保存规则
  const handleSave = () => {
    // 验证表单
    if (!formData.name.trim()) {
      toast.error('请输入规则名称');
      return;
    }

    if (!formData.content.trim()) {
      toast.error('请输入规则内容');
      return;
    }

    const ruleData: SimpleRule = {
      id: editingRule?.id || `rule_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name: formData.name.trim(),
      content: formData.content.trim(),
      type: formData.type,
      createdAt: editingRule?.createdAt || new Date().toISOString()
    };

    onSuccess(ruleData);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {editingRule ? '编辑规则' : '添加新规则'}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* 规则名称 */}
          <div className="space-y-2">
            <Label htmlFor="rule-name" className="text-sm font-medium">
              规则名称 *
            </Label>
            <Input
              id="rule-name"
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              placeholder={placeholders.name}
              className="w-full"
            />
            <p className="text-xs text-muted-foreground">
              简短描述这个规则的主要用途
            </p>
          </div>

          {/* 规则内容 */}
          <div className="space-y-2">
            <Label htmlFor="rule-content" className="text-sm font-medium">
              规则内容 *
            </Label>
            <Textarea
              id="rule-content"
              value={formData.content}
              onChange={(e) => handleInputChange('content', e.target.value)}
              placeholder={placeholders.content}
              className="min-h-[120px] w-full resize-none"
              rows={6}
            />
            <p className="text-xs text-muted-foreground">
              详细描述这个规则的具体要求，可以使用自然语言自由表达
            </p>
          </div>
        </div>

        {/* 操作按钮 */}
        <div className="flex justify-end gap-3 pt-4 border-t">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            取消
          </Button>
          <Button
            onClick={handleSave}
          >
            {editingRule ? '保存修改' : '添加规则'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SimpleRuleForm;