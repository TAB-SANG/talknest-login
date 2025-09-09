import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, AlertTriangle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface ProofreadingError {
  type: 'typo' | 'grammar' | 'style';
  text: string;
  suggestion: string;
  position: number;
  context: string;
  severity: 'high' | 'medium' | 'low';
}

interface ProofreadingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  content: string;
  onContentChange: (newContent: string) => void;
  disabled?: boolean;
}

export const ProofreadingDialog: React.FC<ProofreadingDialogProps> = ({
  open,
  onOpenChange,
  content,
  onContentChange,
  disabled = false
}) => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errors, setErrors] = useState<ProofreadingError[]>([]);
  const [currentErrorIndex, setCurrentErrorIndex] = useState(-1);

  // 基础错别字检测规则
  const basicTypoRules = [
    { wrong: '的地得', correct: '地', pattern: /([^的地得])的(是|在|有|会|能|可以|应该|必须|要|想|去|来|做|说|看|听|想|知道|觉得|认为)/, type: 'grammar' },
    { wrong: '在', correct: '再', pattern: /(在)次/, type: 'typo' },
    { wrong: '再', correct: '在', pattern: /(再)(这里|那里|家里|学校|公司)/, type: 'typo' },
    { wrong: '做', correct: '作', pattern: /(做)(为|用|者|家|品|业|文)/, type: 'typo' },
    { wrong: '作', correct: '做', pattern: /(作)(饭|菜|事|工|梦|客)/, type: 'typo' },
    { wrong: '的', correct: '得', pattern: /(走|跑|说|做|看|听|想|笑|哭|唱|跳|写|读|画|玩|睡|吃|喝|穿|买|卖|学|教|工作|休息|运动|旅行)(的)(很|非常|特别|相当|比较|最|更|太|挺|真|好|快|慢|多|少|高|低|大|小|远|近|早|晚|新|旧|美|丑|干净|脏|热|冷|甜|苦|酸|辣|香|臭)/, type: 'grammar' },
    { wrong: '的', correct: '地', pattern: /(认真|仔细|快速|慢慢|悄悄|静静|默默|轻轻|重重|深深|浅浅|高高|低低|大大|小小|远远|近近|新新|旧旧|美美|丑丑|干干净净|脏脏|热热|冷冷|甜甜|苦苦|酸酸|辣辣|香香|臭臭)(的)(说|做|看|听|想|笑|哭|唱|跳|写|读|画|玩|睡|吃|喝|穿|买|卖|学|教|工作|休息|运动|旅行|走|跑|飞|游|爬|跳跃)/, type: 'grammar' },
  ];

  // 常见错别字字典
  const commonTypos = [
    { wrong: '即然', correct: '既然' },
    { wrong: '因该', correct: '应该' },
    { wrong: '不但', correct: '不但' },
    { wrong: '不至', correct: '不止' },
    { wrong: '松懈', correct: '松懈' },
    { wrong: '在做', correct: '再做' },
    { wrong: '在说', correct: '再说' },
    { wrong: '暂缓', correct: '暂缓' },
    { wrong: '战胜', correct: '战胜' },
    { wrong: '赶快', correct: '赶快' },
    { wrong: '吃惊', correct: '吃惊' }
  ];

  // 执行校对
  const performProofreading = async () => {
    if (!content || disabled) return;
    
    setIsAnalyzing(true);
    setErrors([]);
    setCurrentErrorIndex(-1);

    try {
      const foundErrors: ProofreadingError[] = [];

      // 基础规则检测
      basicTypoRules.forEach((rule, ruleIndex) => {
        const matches = Array.from(content.matchAll(new RegExp(rule.pattern, 'g')));
        matches.forEach((match) => {
          if (match.index !== undefined) {
            const contextStart = Math.max(0, match.index - 10);
            const contextEnd = Math.min(content.length, match.index + match[0].length + 10);
            const context = content.substring(contextStart, contextEnd);
            
            foundErrors.push({
              type: rule.type as 'typo' | 'grammar',
              text: match[0],
              suggestion: match[0].replace(match[1], rule.correct),
              position: match.index,
              context: context,
              severity: 'medium'
            });
          }
        });
      });

      // 常见错别字检测
      commonTypos.forEach((typo) => {
        const regex = new RegExp(typo.wrong, 'g');
        const matches = Array.from(content.matchAll(regex));
        matches.forEach((match) => {
          if (match.index !== undefined) {
            const contextStart = Math.max(0, match.index - 10);
            const contextEnd = Math.min(content.length, match.index + match[0].length + 10);
            const context = content.substring(contextStart, contextEnd);
            
            foundErrors.push({
              type: 'typo',
              text: match[0],
              suggestion: typo.correct,
              position: match.index,
              context: context,
              severity: 'high'
            });
          }
        });
      });

      // 按位置排序
      foundErrors.sort((a, b) => a.position - b.position);
      
      setErrors(foundErrors);
      setCurrentErrorIndex(foundErrors.length > 0 ? 0 : -1);
      
      if (foundErrors.length === 0) {
        toast.success('未发现错别字！');
      } else {
        toast.info(`发现 ${foundErrors.length} 个可能的错误`);
      }
      
    } catch (error) {
      console.error('校对出错:', error);
      toast.error('校对过程中出现错误');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // 应用修改
  const applyFix = (errorIndex: number) => {
    if (errorIndex < 0 || errorIndex >= errors.length) return;
    
    const error = errors[errorIndex];
    const newContent = 
      content.substring(0, error.position) +
      error.suggestion +
      content.substring(error.position + error.text.length);
    
    onContentChange(newContent);
    
    // 移除已修复的错误
    const newErrors = errors.filter((_, index) => index !== errorIndex);
    setErrors(newErrors);
    
    // 调整当前错误索引
    if (newErrors.length === 0) {
      setCurrentErrorIndex(-1);
      toast.success('所有错误已修复！');
    } else if (errorIndex < newErrors.length) {
      setCurrentErrorIndex(errorIndex);
    } else {
      setCurrentErrorIndex(newErrors.length - 1);
    }
    
    toast.success('已修复');
  };

  // 应用所有修改
  const applyAllFixes = () => {
    if (errors.length === 0) return;
    
    let newContent = content;
    let offset = 0;
    
    // 从后往前应用修改，避免位置偏移问题
    const sortedErrors = [...errors].sort((a, b) => b.position - a.position);
    
    sortedErrors.forEach((error) => {
      newContent = 
        newContent.substring(0, error.position) +
        error.suggestion +
        newContent.substring(error.position + error.text.length);
    });
    
    onContentChange(newContent);
    setErrors([]);
    setCurrentErrorIndex(-1);
    toast.success(`已修复所有 ${sortedErrors.length} 个错误！`);
  };

  // 跳转到错误位置
  const goToError = (index: number) => {
    setCurrentErrorIndex(index);
  };

  // 获取错误类型样式
  const getErrorBadgeVariant = (type: string, severity: string) => {
    if (type === 'typo') return 'destructive';
    if (type === 'grammar') return 'secondary';
    return 'outline';
  };

  // 启动对话框时自动开始校对
  useEffect(() => {
    if (open && content) {
      performProofreading();
    }
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4" />
            文本校对
            {isAnalyzing && <Loader2 className="w-4 h-4 animate-spin" />}
          </DialogTitle>
          <DialogDescription>
            检测文本中的错别字和常见语法错误
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          {/* 操作按钮 */}
          <div className="flex gap-2">
            <Button
              size="sm"
              onClick={performProofreading}
              disabled={!content || disabled || isAnalyzing}
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                  检测中...
                </>
              ) : (
                '重新检测'
              )}
            </Button>
            {errors.length > 0 && (
              <Button
                size="sm"
                variant="secondary"
                onClick={applyAllFixes}
                disabled={disabled}
              >
                修复全部
              </Button>
            )}
          </div>

          {/* 错误统计 */}
          <div className="text-sm text-muted-foreground">
            {isAnalyzing ? (
              '正在检测错别字...'
            ) : errors.length > 0 ? (
              `发现 ${errors.length} 个可能的错误`
            ) : (
              '未发现错误'
            )}
          </div>

          {/* 错误列表 */}
          {errors.length > 0 && (
            <ScrollArea className="h-[400px] border rounded-lg p-4">
              <div className="space-y-3">
                {errors.map((error, index) => (
                  <div
                    key={index}
                    className={`p-3 border rounded-lg space-y-2 cursor-pointer transition-colors ${
                      currentErrorIndex === index 
                        ? 'border-primary bg-primary/5' 
                        : 'hover:bg-muted/50'
                    }`}
                    onClick={() => goToError(index)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge variant={getErrorBadgeVariant(error.type, error.severity)}>
                          {error.type === 'typo' ? '错别字' : '语法'}
                        </Badge>
                        <span className="text-sm font-medium">{error.text}</span>
                        <span className="text-sm text-muted-foreground">→</span>
                        <span className="text-sm text-green-600 font-medium">{error.suggestion}</span>
                      </div>
                      <Button
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          applyFix(index);
                        }}
                        disabled={disabled}
                      >
                        修复
                      </Button>
                    </div>
                    <div className="text-xs text-muted-foreground bg-muted p-2 rounded">
                      上下文：{error.context}
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}

          {/* 空状态 */}
          {!isAnalyzing && errors.length === 0 && content && (
            <div className="text-center py-8 text-muted-foreground">
              <CheckCircle className="w-12 h-12 mx-auto mb-2 text-green-500" />
              <p>文本校对完成，未发现错误！</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};