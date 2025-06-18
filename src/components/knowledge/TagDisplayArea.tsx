
import React, { useState } from 'react';
import { Save, Edit2, Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { TagDimensionsFile } from '@/types/tagDimensionsFile';
import { TagDimensionsFileService } from '@/services/TagDimensionsFileService';

interface TagDisplayAreaProps {
  selectedFile: TagDimensionsFile | undefined;
  onFileUpdated: (fileId: string, content: string, tags: string[]) => void;
}

const TagDisplayArea: React.FC<TagDisplayAreaProps> = ({
  selectedFile,
  onFileUpdated
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState('');
  const [fileName, setFileName] = useState('');

  React.useEffect(() => {
    if (selectedFile) {
      setEditContent(selectedFile.content);
      setFileName(selectedFile.name);
    }
  }, [selectedFile]);

  const handleEditStart = () => {
    setIsEditing(true);
  };

  const handleEditSave = () => {
    if (!selectedFile) return;

    const extractedTags = TagDimensionsFileService.extractTagsFromContent(editContent);
    const success = TagDimensionsFileService.updateFileContent(selectedFile.id, editContent, extractedTags);
    
    if (success) {
      onFileUpdated(selectedFile.id, editContent, extractedTags);
      setIsEditing(false);
      toast.success('文件内容已更新');
    } else {
      toast.error('更新文件内容失败');
    }
  };

  const handleEditCancel = () => {
    if (selectedFile) {
      setEditContent(selectedFile.content);
      setFileName(selectedFile.name);
    }
    setIsEditing(false);
  };

  if (!selectedFile) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center text-muted-foreground">
          <p className="text-lg mb-2">请选择一个标签维度文件</p>
          <p className="text-sm">从左侧列表中选择文件来查看和编辑标签维度内容</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-semibold">{selectedFile.name}</h2>
          {!isEditing && (
            <Button variant="ghost" size="sm" onClick={handleEditStart}>
              <Edit2 className="h-4 w-4" />
            </Button>
          )}
        </div>
        {isEditing && (
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handleEditCancel}>
              <X className="h-4 w-4" />
              取消
            </Button>
            <Button size="sm" onClick={handleEditSave}>
              <Check className="h-4 w-4" />
              保存
            </Button>
          </div>
        )}
      </div>

      <div className="space-y-2">
        <div className="text-sm text-muted-foreground">
          创建时间: {new Date(selectedFile.createdAt).toLocaleString()}
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">标签维度内容</label>
        {isEditing ? (
          <Textarea
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            className="min-h-[200px] font-mono text-sm"
            placeholder="输入标签维度内容..."
          />
        ) : (
          <div className="p-3 bg-muted rounded-md min-h-[200px] whitespace-pre-wrap font-mono text-sm">
            {selectedFile.content || '暂无内容'}
          </div>
        )}
      </div>

      {selectedFile.tags && selectedFile.tags.length > 0 && (
        <div className="space-y-2">
          <label className="text-sm font-medium">解析的标签 ({selectedFile.tags.length}个)</label>
          <div className="p-3 bg-muted rounded-md">
            <div className="flex flex-wrap gap-2">
              {selectedFile.tags.map((tag, index) => (
                <span
                  key={index}
                  className="px-2 py-1 bg-primary/10 text-primary rounded text-sm"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {!isEditing && (
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => {
              navigator.clipboard.writeText(selectedFile.content);
              toast.success('已复制到剪贴板');
            }}
          >
            复制内容
          </Button>
        </div>
      )}
    </div>
  );
};

export default TagDisplayArea;
