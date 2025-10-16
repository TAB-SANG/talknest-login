
import React from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { RefreshCw, FileUp } from 'lucide-react';

interface ContextCardProps {
  title: string;
  description: string;
  value: string;
  onChange: (value: string) => void;
  onReset: () => void;
  onImport: () => void;
}

const ContextCard = ({ 
  title, 
  description, 
  value, 
  onChange, 
  onReset, 
  onImport 
}: ContextCardProps) => {
  // 直接使用props中的value，不使用本地状态，避免状态不同步
  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value;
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
        <div className="flex flex-col space-y-2">
          <Textarea
            placeholder={`输入${title}...`}
            value={value}
            onChange={handleChange}
            className="min-h-[200px]"
          />
          <Button 
            variant="outline" 
            onClick={onImport}
            className="self-end"
          >
            <FileUp className="mr-2 h-4 w-4" />
            导入
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default ContextCard;
