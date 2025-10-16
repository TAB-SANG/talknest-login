
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { OutlineRule } from '@/types/outline';
import { X, Plus } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

interface OutlineRuleFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingRule: OutlineRule | null;
  onSuccess: (rule: OutlineRule) => void;
}

const OutlineRuleForm: React.FC<OutlineRuleFormProps> = ({
  open,
  onOpenChange,
  editingRule,
  onSuccess
}) => {
  const [formData, setFormData] = useState<OutlineRule>({
    id: '',
    rule_name: '',
    parameters: [],
    explanation: '',
    purpose: '',
    content: '',
    chapter_cycle: '',
    placement: '',
    reader_attraction: '',
    novel_types: ''
  });
  
  const [paramInput, setParamInput] = useState<string>('');

  // Reset form when editing rule changes
  useEffect(() => {
    if (editingRule) {
      setFormData({
        id: editingRule.id,
        rule_name: editingRule.rule_name,
        parameters: [...editingRule.parameters],
        explanation: editingRule.explanation,
        purpose: editingRule.purpose || '',
        content: editingRule.content || '',
        chapter_cycle: editingRule.chapter_cycle || '',
        placement: editingRule.placement || '',
        reader_attraction: editingRule.reader_attraction || '',
        novel_types: editingRule.novel_types || ''
      });
    } else {
      setFormData({
        id: crypto.randomUUID(), // 为新规则生成 id
        rule_name: '',
        parameters: [],
        explanation: '',
        purpose: '',
        content: '',
        chapter_cycle: '',
        placement: '',
        reader_attraction: '',
        novel_types: ''
      });
    }
  }, [editingRule, open]);

  // Handle form input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Add parameter - 确保添加的是字符串
  const addParameter = () => {
    if (!paramInput.trim()) {
      toast.error('参数不能为空');
      return;
    }
    
    const param = parseInt(paramInput);
    if (isNaN(param)) {
      toast.error('参数必须是数字');
      return;
    }
    
    setFormData(prev => ({
      ...prev,
      parameters: [...prev.parameters, String(param)] // 转换为字符串
    }));
    setParamInput('');
  };

  // Remove parameter
  const removeParameter = (index: number) => {
    setFormData(prev => ({
      ...prev,
      parameters: prev.parameters.filter((_, i) => i !== index)
    }));
  };

  // Save rule
  const handleSave = () => {
    if (!formData.rule_name) {
      toast.error('规则名称是必填项');
      return;
    }

    if (formData.parameters.length === 0) {
      toast.error('至少需要一个参数');
      return;
    }

    if (!formData.explanation) {
      toast.error('规则说明是必填项');
      return;
    }

    onSuccess(formData);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-auto">
        <DialogHeader>
          <DialogTitle>
            {editingRule ? '编辑大纲规则' : '添加大纲规则'}
          </DialogTitle>
        </DialogHeader>
        <ScrollArea className="h-[70vh] pr-4">
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="rule_name">规则名称 *</Label>
              <Input
                id="rule_name"
                name="rule_name"
                value={formData.rule_name}
                onChange={handleInputChange}
                placeholder="例：场景数量、角色数量"
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="parameters">参数 *</Label>
              <div className="flex gap-2">
                <Input
                  id="parameters"
                  value={paramInput}
                  onChange={(e) => setParamInput(e.target.value)}
                  placeholder="输入数字参数"
                  type="number"
                />
                <Button type="button" onClick={addParameter} className="shrink-0">
                  <Plus className="h-4 w-4 mr-1" /> 添加
                </Button>
              </div>
              
              {formData.parameters.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {formData.parameters.map((param, index) => (
                    <div 
                      key={index} 
                      className="flex items-center gap-1 px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-md"
                    >
                      <span>{param}</span>
                      <button 
                        type="button" 
                        onClick={() => removeParameter(index)}
                        className="text-purple-700 dark:text-purple-300 hover:text-purple-900 dark:hover:text-purple-100"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="explanation">规则说明 *</Label>
              <Textarea
                id="explanation"
                name="explanation"
                value={formData.explanation}
                onChange={handleInputChange}
                placeholder="详细解释这个规则的作用和意义..."
                rows={3}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="purpose">用处</Label>
              <Textarea
                id="purpose"
                name="purpose"
                value={formData.purpose}
                onChange={handleInputChange}
                placeholder="该规则的具体用处..."
                rows={2}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="content">内容</Label>
              <Textarea
                id="content"
                name="content"
                value={formData.content}
                onChange={handleInputChange}
                placeholder="规则相关的内容描述..."
                rows={2}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="chapter_cycle">章节周期</Label>
              <Input
                id="chapter_cycle"
                name="chapter_cycle"
                value={formData.chapter_cycle}
                onChange={handleInputChange}
                placeholder="例：每3章、每章节结尾等"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="placement">放置位置</Label>
              <Input
                id="placement"
                name="placement"
                value={formData.placement}
                onChange={handleInputChange}
                placeholder="例：章节开头、高潮部分等"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="reader_attraction">如何吸引读者</Label>
              <Textarea
                id="reader_attraction"
                name="reader_attraction"
                value={formData.reader_attraction}
                onChange={handleInputChange}
                placeholder="描述如何使用此规则吸引读者..."
                rows={2}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="novel_types">适用小说类别</Label>
              <Input
                id="novel_types"
                name="novel_types"
                value={formData.novel_types}
                onChange={handleInputChange}
                placeholder="例：奇幻、爱情、科幻等"
              />
            </div>
          </div>
        </ScrollArea>
        
        <div className="flex justify-end gap-2 pt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            取消
          </Button>
          <Button onClick={handleSave}>
            保存
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default OutlineRuleForm;
