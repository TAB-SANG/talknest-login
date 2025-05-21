
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { OutlineFile } from '@/types/outlineFile';
import { useOutline } from '@/contexts/OutlineContext';
import { Save, Edit } from 'lucide-react';
import { toast } from 'sonner';

interface OutlineFileEditorProps {
  file: OutlineFile;
}

const OutlineFileEditor = ({ file }: OutlineFileEditorProps) => {
  const { updateOutlineFile } = useOutline();
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(file.name);
  const [content, setContent] = useState(file.content);

  // 当文件变化时更新状态
  useEffect(() => {
    setName(file.name);
    setContent(file.content);
  }, [file]);

  const handleSave = async () => {
    if (!name.trim()) {
      toast.error('大纲名称不能为空');
      return;
    }

    try {
      await updateOutlineFile(file.id, {
        name,
        content
      });
      setIsEditing(false);
      toast.success('大纲已保存');
    } catch (error) {
      console.error('保存大纲失败:', error);
      toast.error('保存大纲失败');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div className="flex-1">
          {isEditing ? (
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="text-xl font-bold"
            />
          ) : (
            <h2 className="text-xl font-bold">{name}</h2>
          )}
          <p className="text-sm text-muted-foreground">
            最后更新: {new Date(file.updatedAt).toLocaleString()}
          </p>
        </div>
        <div className="flex gap-2">
          {isEditing ? (
            <Button onClick={handleSave}>
              <Save className="h-4 w-4 mr-2" />
              保存
            </Button>
          ) : (
            <Button onClick={() => setIsEditing(true)}>
              <Edit className="h-4 w-4 mr-2" />
              编辑
            </Button>
          )}
        </div>
      </div>

      <Textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        className="min-h-[calc(100vh-200px)]"
        placeholder="大纲内容..."
        readOnly={!isEditing}
      />
    </div>
  );
};

export default OutlineFileEditor;
