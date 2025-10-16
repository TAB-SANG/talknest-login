import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Wand2, CheckCircle, AlertCircle } from 'lucide-react';
import { FormatOptions, defaultFormatOptions, NovelFormatter } from '@/utils/novelFormatter';

interface FormatDialogProps {
  trigger?: React.ReactNode;
  content: string;
  onFormat: (formattedContent: string, options: FormatOptions) => void;
  disabled?: boolean;
}

const FormatDialog = ({ trigger, content, onFormat, disabled = false }: FormatDialogProps) => {
  const [open, setOpen] = useState(false);
  const [options, setOptions] = useState<FormatOptions>(defaultFormatOptions);
  const [previewMode, setPreviewMode] = useState(false);
  const [formattedContent, setFormattedContent] = useState('');

  const handleOptionChange = (key: keyof FormatOptions, value: boolean) => {
    setOptions(prev => ({ ...prev, [key]: value }));
  };

  const handlePreview = () => {
    const formatted = NovelFormatter.formatText(content, options);
    setFormattedContent(formatted);
    setPreviewMode(true);
  };

  const handleConfirm = () => {
    const formatted = formattedContent || NovelFormatter.formatText(content, options);
    onFormat(formatted, options);
    setOpen(false);
    setPreviewMode(false);
  };

  const handleCancel = () => {
    setOpen(false);
    setPreviewMode(false);
    setFormattedContent('');
  };

  // 检查引号配对
  const quoteCheck = NovelFormatter.checkQuotePairs(content);

  const formatOptionsList: Array<{
    key: keyof FormatOptions;
    label: string;
    description: string;
  }> = [
    {
      key: 'paragraphIndent',
      label: '段落缩进',
      description: '为每个段落添加两个全角空格缩进'
    },
    {
      key: 'standardizePunctuation',
      label: '标点规范化',
      description: '统一使用中文标点符号和引号'
    },
    {
      key: 'formatDialogue',
      label: '对话格式化',
      description: '优化对话段落的格式和间距'
    },
    {
      key: 'cleanSpacing',
      label: '清理空格',
      description: '清理多余的空格和空行'
    },
    {
      key: 'optimizeParagraphs',
      label: '段落优化',
      description: '优化段落分割和间距'
    }
  ];

  if (!content || content.trim() === '') {
    return (
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          {trigger || (
            <Button variant="outline" size="sm" disabled={true}>
              <Wand2 className="w-4 h-4 mr-1" />
              一键排版
            </Button>
          )}
        </DialogTrigger>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" size="sm" disabled={disabled}>
            <Wand2 className="w-4 h-4 mr-1" />
            一键排版
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Wand2 className="w-5 h-5" />
            小说排版设置
          </DialogTitle>
          <DialogDescription>
            选择排版选项，优化小说文本格式
          </DialogDescription>
        </DialogHeader>

        <div className="flex gap-6 h-[600px]">
          {/* 左侧选项面板 */}
          <div className="w-80 flex flex-col gap-4">
            <div>
              <h3 className="font-medium mb-3">排版选项</h3>
              <div className="space-y-3">
                {formatOptionsList.map((option) => (
                  <div key={option.key} className="flex items-start space-x-3">
                    <Checkbox
                      id={option.key}
                      checked={options[option.key]}
                      onCheckedChange={(checked) => 
                        handleOptionChange(option.key, checked as boolean)
                      }
                    />
                    <div className="grid gap-1.5 leading-none">
                      <label
                        htmlFor={option.key}
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                      >
                        {option.label}
                      </label>
                      <p className="text-xs text-muted-foreground">
                        {option.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <Separator />

            {/* 文本检查 */}
            <div>
              <h3 className="font-medium mb-3">文本检查</h3>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  {quoteCheck.isValid ? (
                    <CheckCircle className="w-4 h-4 text-green-600" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-orange-600" />
                  )}
                  <span className="text-sm">
                    {quoteCheck.isValid ? '引号配对正常' : '引号配对异常'}
                  </span>
                </div>
                {!quoteCheck.isValid && (
                  <div className="text-xs text-orange-600 ml-6">
                    {quoteCheck.issues.map((issue, index) => (
                      <div key={index}>• {issue}</div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <Separator />

            {/* 统计信息 */}
            <div>
              <h3 className="font-medium mb-3">文本信息</h3>
              <div className="space-y-2 text-sm text-muted-foreground">
                <div>字符数: {content.length.toLocaleString()}</div>
                <div>段落数: {content.split('\n').filter(line => line.trim() !== '').length}</div>
              </div>
            </div>

            {/* 操作按钮 */}
            <div className="mt-auto space-y-2">
              {!previewMode ? (
                <>
                  <Button onClick={handlePreview} className="w-full">
                    预览效果
                  </Button>
                  <Button 
                    onClick={() => {
                      const formatted = NovelFormatter.formatText(content, options);
                      onFormat(formatted, options);
                      setOpen(false);
                    }} 
                    variant="outline" 
                    className="w-full"
                  >
                    直接应用
                  </Button>
                </>
              ) : (
                <>
                  <Button onClick={handleConfirm} className="w-full">
                    确认应用
                  </Button>
                  <Button onClick={handleCancel} variant="outline" className="w-full">
                    取消
                  </Button>
                </>
              )}
            </div>
          </div>

          {/* 右侧预览面板 */}
          <div className="flex-1 flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-medium">
                {previewMode ? '格式化预览' : '原始内容'}
              </h3>
              {previewMode && (
                <Badge variant="secondary">已格式化</Badge>
              )}
            </div>
            
            <div className="flex-1 border rounded-md p-4 overflow-auto bg-muted/30">
              <pre className="whitespace-pre-wrap text-sm leading-relaxed font-mono">
                {previewMode ? formattedContent : content}
              </pre>
            </div>

            {previewMode && (
              <div className="mt-3 text-xs text-muted-foreground">
                <div>格式化后字符数: {formattedContent.length.toLocaleString()}</div>
                <div>
                  变化: {formattedContent.length - content.length > 0 ? '+' : ''}
                  {(formattedContent.length - content.length).toLocaleString()} 字符
                </div>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default FormatDialog;