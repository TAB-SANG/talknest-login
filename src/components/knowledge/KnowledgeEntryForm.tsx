
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

// Define the type for a knowledge base entry
type KnowledgeEntry = {
  id: number;
  axis: string;
  tag: string;
  explanation: string | null;
  examples: string | null;
  created_at: string;
  updated_at: string;
};

interface KnowledgeEntryFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingEntry: KnowledgeEntry | null;
  onSuccess: () => void;
}

const KnowledgeEntryForm: React.FC<KnowledgeEntryFormProps> = ({
  open,
  onOpenChange,
  editingEntry,
  onSuccess
}) => {
  // Form state
  const [formData, setFormData] = useState({
    axis: editingEntry?.axis || '',
    tag: editingEntry?.tag || '',
    explanation: editingEntry?.explanation || '',
    examples: editingEntry?.examples || ''
  });

  // Reset form when editing entry changes
  React.useEffect(() => {
    setFormData({
      axis: editingEntry?.axis || '',
      tag: editingEntry?.tag || '',
      explanation: editingEntry?.explanation || '',
      examples: editingEntry?.examples || ''
    });
  }, [editingEntry]);

  // Handle form input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Save entry (create or update)
  const handleSave = async () => {
    try {
      if (!formData.axis || !formData.tag) {
        toast.error('轴和标签是必填项');
        return;
      }

      if (editingEntry) {
        // Update existing entry
        const { error } = await supabase
          .from('knowledge_base')
          .update({
            axis: formData.axis,
            tag: formData.tag,
            explanation: formData.explanation || null,
            examples: formData.examples || null,
            updated_at: new Date().toISOString()
          })
          .eq('id', editingEntry.id);

        if (error) throw error;
        toast.success('知识库条目已更新');
      } else {
        // Create new entry
        const { error } = await supabase
          .from('knowledge_base')
          .insert({
            axis: formData.axis,
            tag: formData.tag,
            explanation: formData.explanation || null,
            examples: formData.examples || null
          });

        if (error) throw error;
        toast.success('知识库条目已创建');
      }

      onOpenChange(false);
      onSuccess();
    } catch (error) {
      console.error('Error saving entry:', error);
      toast.error('保存知识库条目失败');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>
            {editingEntry ? '编辑知识库条目' : '添加知识库条目'}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">所属轴 *</label>
              <Input
                name="axis"
                value={formData.axis}
                onChange={handleInputChange}
                placeholder="例：情节、风格、主题"
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">标签 *</label>
              <Input
                name="tag"
                value={formData.tag}
                onChange={handleInputChange}
                placeholder="例：复仇、成长、冒险"
                required
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium">标签解释</label>
            <Textarea
              name="explanation"
              value={formData.explanation}
              onChange={handleInputChange}
              placeholder="详细解释这个标签的含义..."
              rows={3}
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium">标签示例</label>
            <Textarea
              name="examples"
              value={formData.examples}
              onChange={handleInputChange}
              placeholder="提供一些使用这个标签的例子..."
              rows={3}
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

export default KnowledgeEntryForm;
