
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { OutlineRule } from '@/types/outline';
import { X, Plus } from 'lucide-react';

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
    rule_name: '',
    parameters: [],
    explanation: ''
  });
  
  const [paramInput, setParamInput] = useState<string>('');

  // Reset form when editing rule changes
  useEffect(() => {
    if (editingRule) {
      setFormData({
        rule_name: editingRule.rule_name,
        parameters: [...editingRule.parameters],
        explanation: editingRule.explanation
      });
    } else {
      setFormData({
        rule_name: '',
        parameters: [],
        explanation: ''
      });
    }
  }, [editingRule, open]);

  // Handle form input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Add parameter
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
      parameters: [...prev.parameters, param]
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
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>
            {editingRule ? '编辑大纲规则' : '添加大纲规则'}
          </DialogTitle>
        </DialogHeader>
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
        </div>
        
        <div className="flex justify-end gap-2">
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
