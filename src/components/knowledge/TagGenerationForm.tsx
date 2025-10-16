
import React from 'react';
import { Tags } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

interface TagGenerationFormProps {
  promptText: string;
  setPromptText: (text: string) => void;
  onGenerate: () => void;
  isGenerating: boolean;
  isUserLoggedIn: boolean;
}

const TagGenerationForm: React.FC<TagGenerationFormProps> = ({
  promptText,
  setPromptText,
  onGenerate,
  isGenerating,
  isUserLoggedIn
}) => {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <label className="text-sm font-medium">输入提示词</label>
        <Textarea
          value={promptText}
          onChange={(e) => setPromptText(e.target.value)}
          placeholder="描述你想要的小说类型、风格、主题或其他方面..."
          rows={4}
        />
        <p className="text-xs text-muted-foreground">提示：提供更详细的描述可以获得更准确的标签</p>
      </div>

      <Button 
        onClick={onGenerate} 
        disabled={isGenerating || !promptText.trim() || !isUserLoggedIn}
        className="w-full"
      >
        {isGenerating ? (
          <>
            <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent"></div>
            生成中...
          </>
        ) : (
          <>
            <Tags className="mr-2 h-4 w-4" />
            生成标签维度
          </>
        )}
      </Button>

      {!isUserLoggedIn && (
        <p className="text-sm text-muted-foreground text-center">
          请先登录后再使用标签生成功能
        </p>
      )}
    </div>
  );
};

export default TagGenerationForm;
