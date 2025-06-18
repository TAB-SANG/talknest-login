
import React from 'react';
import { Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import DeletableTag from './DeletableTag';

interface TagDisplayAreaProps {
  generatedTags: string[];
  onTagDelete: (tag: string) => void;
  onSaveToFile: () => void;
}

const TagDisplayArea: React.FC<TagDisplayAreaProps> = ({
  generatedTags,
  onTagDelete,
  onSaveToFile
}) => {
  // 格式化标签
  const getFormattedTags = () => {
    if (generatedTags.length === 0) return '';
    
    return `以下是生成的标签维度，请在写作时参考这些维度：\n${generatedTags.join('，')}`;
  };

  if (generatedTags.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4 mt-4">
      <div className="space-y-2">
        <label className="text-sm font-medium">生成的标签维度</label>
        <div className="p-3 bg-muted rounded-md">
          <div className="flex flex-wrap gap-2">
            {generatedTags.map((tag, index) => (
              <DeletableTag 
                key={index} 
                tag={tag} 
                onDelete={onTagDelete}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">可供其他AI系统使用的格式</label>
        <Textarea
          value={getFormattedTags()}
          readOnly
          rows={4}
          className="font-mono text-sm"
        />
        <div className="flex justify-end gap-2">
          <Button 
            variant="outline" 
            size="sm"
            onClick={onSaveToFile}
          >
            <Save className="mr-2 h-4 w-4" />
            保存到文件
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => {
              navigator.clipboard.writeText(getFormattedTags());
              toast.success('已复制到剪贴板');
            }}
          >
            复制
          </Button>
        </div>
      </div>
    </div>
  );
};

export default TagDisplayArea;
