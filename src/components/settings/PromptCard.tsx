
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
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="min-h-[150px]"
        />
      </CardContent>
    </Card>
  );
};

export default PromptCard;
