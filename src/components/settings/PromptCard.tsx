
import React from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { RefreshCw } from 'lucide-react';

interface PromptCardProps {
  title: string;
  description: string;
  value: string;
  onChange: (value: string) => void;
  onReset: () => void;
}

const PromptCard = ({ title, description, value, onChange, onReset }: PromptCardProps) => {
  // 使用本地状态来跟踪文本区域的值
  const [localValue, setLocalValue] = React.useState(value);

  // 当props中的value更新时，同步更新本地状态
  React.useEffect(() => {
    setLocalValue(value);
  }, [value]);

  // 处理文本区域的变化
  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    setLocalValue(newValue);
    onChange(newValue);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          {title}
          <Button 
            variant="ghost" 
            size="icon" 
            className="ml-2" 
            onClick={onReset}
            title="恢复默认设置"
          >
            <RefreshCw className="h-4 w-4" />
          </Button>
        </CardTitle>
        <CardDescription>
          {description}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Textarea
          placeholder={`输入${title}...`}
          value={localValue}
          onChange={handleChange}
          className="min-h-[150px]"
        />
      </CardContent>
    </Card>
  );
};

export default PromptCard;
