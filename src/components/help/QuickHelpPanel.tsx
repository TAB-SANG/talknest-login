
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { HelpCircle, BookOpen, Settings, PenTool } from 'lucide-react';

interface QuickHelpPanelProps {
  quickHelp: string[];
  currentPath: string;
  onQuestionClick: (question: string) => void;
}

export function QuickHelpPanel({ quickHelp, currentPath, onQuestionClick }: QuickHelpPanelProps) {
  const getPageIcon = () => {
    if (currentPath.includes('/knowledge')) return <BookOpen className="h-4 w-4" />;
    if (currentPath.includes('/settings')) return <Settings className="h-4 w-4" />;
    if (currentPath.includes('/outline')) return <PenTool className="h-4 w-4" />;
    return <HelpCircle className="h-4 w-4" />;
  };

  const getPageName = () => {
    if (currentPath.includes('/knowledge')) return '知识库';
    if (currentPath.includes('/settings')) return '设置库';
    if (currentPath.includes('/outline')) return '大纲库';
    if (currentPath.includes('/novel')) return '小说创作';
    if (currentPath.includes('/polish')) return '润色AI';
    if (currentPath.includes('/chat')) return 'AI对话';
    return '首页';
  };

  if (quickHelp.length === 0) return null;

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-sm">
          {getPageIcon()}
          {getPageName()}快速帮助
          <Badge variant="outline" className="ml-auto text-xs">
            {quickHelp.length}个建议
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {quickHelp.map((question, index) => (
          <Button
            key={index}
            variant="ghost"
            size="sm"
            className="w-full justify-start text-left h-auto p-3 text-xs hover:bg-blue-50"
            onClick={() => onQuestionClick(question)}
          >
            <HelpCircle className="h-3 w-3 mr-2 flex-shrink-0" />
            <span className="break-words">{question}</span>
          </Button>
        ))}
      </CardContent>
    </Card>
  );
}
