import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, AlertTriangle, Loader2, Zap, BookOpen, ChevronLeft, ChevronRight, X, Check } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

interface ProofreadingError {
  type: 'typo' | 'grammar' | 'style';
  text: string;
  suggestion: string;
  position: number;
  context: string;
  severity: 'high' | 'medium' | 'low';
  isFixed?: boolean;
  isIgnored?: boolean;
  isAiSuggestion?: boolean;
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
  const { user } = useAuth();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errors, setErrors] = useState<ProofreadingError[]>([]);
  const [currentErrorIndex, setCurrentErrorIndex] = useState(-1);
  const [useAiProofread, setUseAiProofread] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [correctedContent, setCorrectedContent] = useState(content);
  const contentRef = useRef<HTMLDivElement>(null);

  // 基础错别字检测规则
  const basicTypoRules = [
    // 的地得用法
    { wrong: '的', correct: '地', pattern: /(认真|仔细|快速|慢慢|悄悄|静静|默默|轻轻|重重|深深|浅浅|高高|低低|大大|小小|远远|近近|美美|丑丑|干干净净|热热|冷冷|甜甜|苦苦|酸酸|辣辣|香香|臭臭|安静|缓慢|迅速|温柔|粗暴|细心|马虎|专心|随意)(的)(说|做|看|听|想|笑|哭|唱|跳|写|读|画|玩|睡|吃|喝|穿|买|卖|学|教|工作|休息|运动|旅行|走|跑|飞|游|爬|跳跃|思考|观察|表达|创作)/, type: 'grammar' },
    { wrong: '的', correct: '得', pattern: /(走|跑|说|做|看|听|想|笑|哭|唱|跳|写|读|画|玩|睡|吃|喝|穿|买|卖|学|教|工作|休息|运动|旅行|思考|观察|表达|创作|完成|开始|结束|继续|停止|进行)(的)(很|非常|特别|相当|比较|最|更|太|挺|真|好|快|慢|多|少|高|低|大|小|远|近|早|晚|新|旧|美|丑|干净|脏|热|冷|甜|苦|酸|辣|香|臭|不错|糟糕|完美|差劲)/, type: 'grammar' },
    
    // 在再用法
    { wrong: '在', correct: '再', pattern: /(在)(次|来|去|见|说|做|想|试|等|看|听|考虑|商量|讨论|研究)/, type: 'typo' },
    { wrong: '再', correct: '在', pattern: /(再)(这里|那里|家里|学校|公司|办公室|房间|外面|里面|上面|下面|前面|后面|左边|右边|中间|旁边)/, type: 'typo' },
    
    // 做作用法
    { wrong: '做', correct: '作', pattern: /(做)(为|用|者|家|品|业|文|品|风|案|品|战|息|弊|假|梦|罢|乱|废|祟|恶|孽)/, type: 'typo' },
    { wrong: '作', correct: '做', pattern: /(作)(饭|菜|事|工|梦|客|人|题|操|活|买卖|生意|决定|选择|准备|计划|安排|检查)/, type: 'typo' },
    
    // 标点符号错误
    { wrong: '。', correct: '！', pattern: /[？！]{2,}/, type: 'style' },
    { wrong: '，', correct: '，', pattern: /[，]{2,}/, type: 'style' },
    
    // 重复字词
    { wrong: '的的', correct: '的', pattern: /(的){2,}/, type: 'typo' },
    { wrong: '了了', correct: '了', pattern: /(了){2,}/, type: 'typo' },
    { wrong: '是是', correct: '是', pattern: /(是){2,}/, type: 'typo' },
  ];

  // 常见错别字字典
  const commonTypos = [
    // 音近字错误
    { wrong: '即然', correct: '既然' },
    { wrong: '因该', correct: '应该' },
    { wrong: '不止', correct: '不只' },
    { wrong: '松懈', correct: '松懈' },
    { wrong: '决对', correct: '绝对' },
    { wrong: '暧昧', correct: '暧昧' },
    { wrong: '暗然', correct: '黯然' },
    { wrong: '按装', correct: '安装' },
    { wrong: '板结', correct: '板结' },
    { wrong: '报怨', correct: '抱怨' },
    { wrong: '抱负', correct: '抱负' },
    { wrong: '倍受', correct: '备受' },
    { wrong: '必需', correct: '必须' },
    { wrong: '辩护', correct: '辩护' },
    { wrong: '变本加利', correct: '变本加厉' },
    { wrong: '病入膏盲', correct: '病入膏肓' },
    { wrong: '不径而走', correct: '不胫而走' },
    { wrong: '不加思索', correct: '不假思索' },
    { wrong: '不能自己', correct: '不能自已' },
    { wrong: '不胜其烦', correct: '不胜其烦' },
    { wrong: '曾今', correct: '曾经' }
  ];

  // AI校对功能
  const performAiProofreading = async (text: string) => {
    if (!user) {
      toast.error('请先登录');
      return null;
    }

    try {
      const { data, error } = await supabase.functions.invoke('jiaodui_ai', {
        body: {
          content: text,
          proofreadingType: 'comprehensive',
          userId: user.id,
          additionalRequirements: '请检查错别字、语法错误、标点符号使用和文本流畅性'
        }
      });

      if (error) {
        console.error('AI校对API调用失败:', error);
        throw new Error(error.message || 'AI校对服务调用失败');
      }

      if (!data) {
        throw new Error('AI校对服务返回空结果');
      }

      return {
        proofreadContent: data.proofreadContent
      };
    } catch (error) {
      console.error('AI校对失败:', error);
      throw error;
    }
  };

  // 执行校对
  const performProofreading = async () => {
    if (!content || disabled) return;
    
    setIsAnalyzing(true);
    setErrors([]);
    setCurrentErrorIndex(-1);
    setAnalysisProgress(0);

    try {
      const foundErrors: ProofreadingError[] = [];
      let progress = 0;

      // 基础规则检测
      setAnalysisProgress(20);
      progress = 20;
      
      basicTypoRules.forEach((rule, ruleIndex) => {
        const matches = Array.from(content.matchAll(new RegExp(rule.pattern, 'g')));
        matches.forEach((match) => {
          if (match.index !== undefined) {
            const contextStart = Math.max(0, match.index - 20);
            const contextEnd = Math.min(content.length, match.index + match[0].length + 20);
            const context = content.substring(contextStart, contextEnd);
            
            foundErrors.push({
              type: rule.type as 'typo' | 'grammar' | 'style',
              text: match[0],
              suggestion: match[0].replace(match[1] || match[0], rule.correct),
              position: match.index,
              context: context,
              severity: rule.type === 'style' ? 'low' : 'medium'
            });
          }
        });
        progress = 20 + (ruleIndex / basicTypoRules.length) * 30;
        setAnalysisProgress(progress);
      });

      // 常见错别字检测
      setAnalysisProgress(50);
      commonTypos.forEach((typo, typoIndex) => {
        const regex = new RegExp(typo.wrong, 'g');
        const matches = Array.from(content.matchAll(regex));
        matches.forEach((match) => {
          if (match.index !== undefined) {
            const contextStart = Math.max(0, match.index - 20);
            const contextEnd = Math.min(content.length, match.index + match[0].length + 20);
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
        progress = 50 + (typoIndex / commonTypos.length) * 30;
        setAnalysisProgress(progress);
      });

      // 其他检测
      setAnalysisProgress(80);
      
      // 检测重复标点
      const punctuationPattern = /[。！？，；：""''（）【】《》〈〉「」『』]{2,}/g;
      const punctuationMatches = Array.from(content.matchAll(punctuationPattern));
      punctuationMatches.forEach((match) => {
        if (match.index !== undefined) {
          const contextStart = Math.max(0, match.index - 20);
          const contextEnd = Math.min(content.length, match.index + match[0].length + 20);
          const context = content.substring(contextStart, contextEnd);
          
          foundErrors.push({
            type: 'style',
            text: match[0],
            suggestion: match[0].charAt(0),
            position: match.index,
            context: context,
            severity: 'low'
          });
        }
      });

      // 检测空格问题（中文文本中的多余空格）
      const spacePattern = /[\u4e00-\u9fff]\s+[\u4e00-\u9fff]/g;
      const spaceMatches = Array.from(content.matchAll(spacePattern));
      spaceMatches.forEach((match) => {
        if (match.index !== undefined) {
          const contextStart = Math.max(0, match.index - 20);
          const contextEnd = Math.min(content.length, match.index + match[0].length + 20);
          const context = content.substring(contextStart, contextEnd);
          
          foundErrors.push({
            type: 'style',
            text: match[0],
            suggestion: match[0].replace(/\s+/g, ''),
            position: match.index,
            context: context,
            severity: 'low'
          });
        }
      });

      setAnalysisProgress(100);

      // 如果启用AI校对，将AI结果作为额外的错误添加
      if (useAiProofread) {
        try {
          setAnalysisProgress(90);
          toast.info('正在进行AI智能校对...');
          const aiResult = await performAiProofreading(content);
          if (aiResult && aiResult.proofreadContent && aiResult.proofreadContent !== content) {
            // 将AI校对结果作为一个特殊的错误项添加
            foundErrors.push({
              type: 'style',
              text: content,
              suggestion: aiResult.proofreadContent,
              position: 0,
              context: 'AI智能校对建议',
              severity: 'medium',
              isAiSuggestion: true
            });
            toast.success('AI校对完成！');
          }
        } catch (error) {
          console.error('AI校对失败:', error);
          toast.error('AI校对失败: ' + (error.message || '请稍后重试'));
        }
      }

      // 按位置排序并去重
      const uniqueErrors = foundErrors.filter((error, index, self) => 
        index === self.findIndex(e => e.position === error.position && e.text === error.text)
      );
      uniqueErrors.sort((a, b) => a.position - b.position);
      
      setErrors(uniqueErrors);
      setCorrectedContent(content);
      const firstUnprocessedIndex = findNextUnprocessedError(0);
      setCurrentErrorIndex(firstUnprocessedIndex);
      
      if (uniqueErrors.length === 0 && !useAiProofread) {
        toast.success('恭喜！未发现明显错误');
      } else if (uniqueErrors.length > 0) {
        toast.info(`发现 ${uniqueErrors.length} 个可能的问题，开始逐个检查`);
        if (firstUnprocessedIndex !== -1) {
          setTimeout(() => scrollToError(firstUnprocessedIndex), 100);
        }
      }
      
    } catch (error) {
      console.error('校对出错:', error);
      toast.error('校对过程中出现错误');
    } finally {
      setIsAnalyzing(false);
      setAnalysisProgress(0);
    }
  };

  // 应用当前错误的修改
  const applyCurrentFix = () => {
    if (currentErrorIndex < 0 || currentErrorIndex >= errors.length) return;
    
    const error = errors[currentErrorIndex];
    
    // 如果是AI建议，直接替换整个内容
    if (error.isAiSuggestion) {
      setCorrectedContent(error.suggestion);
      onContentChange(error.suggestion);
      setErrors([]);
      setCurrentErrorIndex(-1);
      toast.success('已应用AI校对结果！');
      return;
    }
    
    let newContent = correctedContent;
    
    // 计算在已修改内容中的实际位置
    let actualPosition = error.position;
    const appliedErrors = errors.slice(0, currentErrorIndex);
    
    // 根据之前的修改调整位置
    appliedErrors.forEach(appliedError => {
      if (appliedError.position < error.position && appliedError.isFixed) {
        const lengthDiff = appliedError.suggestion.length - appliedError.text.length;
        actualPosition += lengthDiff;
      }
    });
    
    newContent = 
      newContent.substring(0, actualPosition) +
      error.suggestion +
      newContent.substring(actualPosition + error.text.length);
    
    setCorrectedContent(newContent);
    
    // 标记当前错误为已修复
    const newErrors = [...errors];
    newErrors[currentErrorIndex] = { ...error, isFixed: true };
    setErrors(newErrors);
    
    // 移动到下一个错误
    goToNextError();
    
    toast.success('已修复');
  };

  // 忽略当前错误
  const ignoreCurrentError = () => {
    if (currentErrorIndex < 0 || currentErrorIndex >= errors.length) return;
    
    // 标记当前错误为已忽略
    const newErrors = [...errors];
    newErrors[currentErrorIndex] = { ...newErrors[currentErrorIndex], isIgnored: true };
    setErrors(newErrors);
    
    // 移动到下一个错误
    goToNextError();
  };

  // 移动到下一个错误
  const goToNextError = () => {
    const nextIndex = findNextUnprocessedError(currentErrorIndex + 1);
    if (nextIndex === -1) {
      // 没有更多错误了
      const processedErrors = errors.filter(e => e.isFixed || e.isIgnored);
      const fixedErrors = errors.filter(e => e.isFixed);
      if (processedErrors.length === errors.length) {
        onContentChange(correctedContent);
        toast.success(`校对完成！共修复 ${fixedErrors.length} 个错误`);
        onOpenChange(false);
      }
    } else {
      setCurrentErrorIndex(nextIndex);
      scrollToError(nextIndex);
    }
  };

  // 移动到上一个错误
  const goToPrevError = () => {
    const prevIndex = findPrevUnprocessedError(currentErrorIndex - 1);
    if (prevIndex !== -1) {
      setCurrentErrorIndex(prevIndex);
      scrollToError(prevIndex);
    }
  };

  // 查找下一个未处理的错误
  const findNextUnprocessedError = (startIndex: number): number => {
    for (let i = startIndex; i < errors.length; i++) {
      if (!errors[i].isFixed && !errors[i].isIgnored) {
        return i;
      }
    }
    return -1;
  };

  // 查找上一个未处理的错误  
  const findPrevUnprocessedError = (startIndex: number): number => {
    for (let i = startIndex; i >= 0; i--) {
      if (!errors[i].isFixed && !errors[i].isIgnored) {
        return i;
      }
    }
    return -1;
  };

  // 滚动到错误位置
  const scrollToError = (errorIndex: number) => {
    if (contentRef.current && errors[errorIndex]) {
      const errorElement = contentRef.current.querySelector(`[data-error-index="${errorIndex}"]`);
      if (errorElement) {
        errorElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  };

  // 渲染带高亮的文本内容
  const renderHighlightedContent = () => {
    if (errors.length === 0) {
      return <div className="whitespace-pre-wrap text-sm leading-relaxed">{correctedContent}</div>;
    }

    let lastIndex = 0;
    const elements: React.ReactNode[] = [];
    
    errors.forEach((error, errorIndex) => {
      // AI建议不需要在文本中高亮
      if (error.isAiSuggestion) return;
      
      // 计算实际位置（考虑之前的修改）
      let actualPosition = error.position;
      const appliedErrors = errors.slice(0, errorIndex);
      
      appliedErrors.forEach(appliedError => {
        if (appliedError.position < error.position && appliedError.isFixed) {
          const lengthDiff = appliedError.suggestion.length - appliedError.text.length;
          actualPosition += lengthDiff;
        }
      });

      // 添加错误位置前的正常文本
      if (actualPosition > lastIndex) {
        elements.push(
          <span key={`text-${lastIndex}`}>
            {correctedContent.substring(lastIndex, actualPosition)}
          </span>
        );
      }

      // 确定当前文本（已修复的用建议文本，未修复的用原文本）
      const currentText = error.isFixed ? error.suggestion : error.text;
      const textLength = error.isFixed ? error.suggestion.length : error.text.length;
      
      // 添加高亮的错误文本
      const isCurrentError = errorIndex === currentErrorIndex;
      const errorClasses = `
        ${error.isFixed ? 'bg-green-200 text-green-800' : 
          error.isIgnored ? 'bg-gray-200 text-gray-600' :
          isCurrentError ? 'bg-yellow-300 text-yellow-900 ring-2 ring-yellow-500' : 
          'bg-red-200 text-red-800'}
        px-1 rounded transition-all duration-200 cursor-pointer
      `;
      
      elements.push(
        <span
          key={`error-${errorIndex}`}
          className={errorClasses}
          data-error-index={errorIndex}
          onClick={() => {
            if (!error.isFixed && !error.isIgnored) {
              setCurrentErrorIndex(errorIndex);
            }
          }}
        >
          {currentText}
        </span>
      );

      lastIndex = actualPosition + textLength;
    });

    // 添加最后一部分文本
    if (lastIndex < correctedContent.length) {
      elements.push(
        <span key={`text-final`}>
          {correctedContent.substring(lastIndex)}
        </span>
      );
    }

    return <div className="whitespace-pre-wrap text-sm leading-relaxed">{elements}</div>;
  };

  // 启动对话框时自动开始校对
  useEffect(() => {
    if (open && content) {
      performProofreading();
    }
  }, [open]);

  // 获取错误类型样式
  const getErrorBadgeVariant = (type: string, severity: string) => {
    if (type === 'typo') return 'destructive';
    if (type === 'grammar') return 'secondary';
    return 'outline';
  };

  // 获取当前错误
  const currentError = currentErrorIndex >= 0 ? errors[currentErrorIndex] : null;
  const unprocessedErrors = errors.filter(e => !e.isFixed && !e.isIgnored);
  const fixedErrors = errors.filter(e => e.isFixed);
  const ignoredErrors = errors.filter(e => e.isIgnored);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4" />
            智能文本校对
            {isAnalyzing && <Loader2 className="w-4 h-4 animate-spin" />}
          </DialogTitle>
          <DialogDescription>
            左侧查看正文，右侧处理修改建议
          </DialogDescription>
        </DialogHeader>
        
        <div className="flex-1 min-h-0 space-y-4">
          {/* 操作栏 */}
          <div className="flex items-center justify-between gap-4 p-3 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-2">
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
                  <>
                    <BookOpen className="w-3 h-3 mr-1" />
                    重新检测
                  </>
                )}
              </Button>
              
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={useAiProofread}
                  onChange={(e) => setUseAiProofread(e.target.checked)}
                  className="rounded"
                />
                <Zap className="w-3 h-3" />
                启用AI校对
              </label>
            </div>
            
            {/* 统计信息 */}
            <div className="text-sm text-muted-foreground">
              {isAnalyzing ? (
                '正在检测...'
              ) : errors.length > 0 ? (
                `总计: ${errors.length} | 待处理: ${unprocessedErrors.length} | 已修复: ${fixedErrors.length} | 已忽略: ${ignoredErrors.length}`
              ) : (
                '未发现问题'
              )}
            </div>
          </div>

          {/* 进度条 */}
          {isAnalyzing && (
            <div className="space-y-1">
              <Progress value={analysisProgress} className="h-2" />
              <div className="text-xs text-muted-foreground">
                校对进度: {Math.round(analysisProgress)}%
              </div>
            </div>
          )}

          {/* 主内容区域：左右分栏 */}
          <div className="flex-1 min-h-0 grid grid-cols-2 gap-4">
            {/* 左侧：正文预览 */}
            <div className="flex flex-col min-h-0">
              <div className="text-sm font-medium mb-2">正文</div>
              <ScrollArea 
                className="flex-1 border rounded-lg p-4 bg-white"
                ref={contentRef}
              >
                {renderHighlightedContent()}
              </ScrollArea>
            </div>

            {/* 右侧：修改建议 */}
            <div className="flex flex-col min-h-0">
              <div className="flex items-center justify-between mb-2">
                <div className="text-sm font-medium">修改建议</div>
                {currentError && (
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <span>{currentErrorIndex + 1}/{errors.length}</span>
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={goToPrevError}
                        disabled={findPrevUnprocessedError(currentErrorIndex - 1) === -1}
                        className="h-6 w-6 p-0"
                      >
                        <ChevronLeft className="w-3 h-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={goToNextError}
                        disabled={findNextUnprocessedError(currentErrorIndex + 1) === -1}
                        className="h-6 w-6 p-0"
                      >
                        <ChevronRight className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                )}
              </div>
              
              <ScrollArea className="flex-1 border rounded-lg">
                <div className="p-4 space-y-3">
                  {errors.length === 0 ? (
                    <div className="text-center text-muted-foreground py-8">
                      {isAnalyzing ? (
                        <div className="flex items-center justify-center gap-2">
                          <Loader2 className="w-4 h-4 animate-spin" />
                          正在检测错误...
                        </div>
                      ) : (
                        <div>
                          <CheckCircle className="w-12 h-12 mx-auto mb-2 text-green-500" />
                          <p className="font-medium text-green-600">未发现问题</p>
                          <p className="text-sm">文本看起来很棒！</p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {errors.map((error, index) => (
                        <div
                          key={index}
                          className={`border rounded-lg p-3 transition-all ${
                            error.isFixed ? 'bg-green-50 border-green-200' :
                            error.isIgnored ? 'bg-gray-50 border-gray-200' :
                            index === currentErrorIndex ? 'bg-yellow-50 border-yellow-300 ring-1 ring-yellow-400' :
                            'bg-white border-gray-200 hover:border-gray-300'
                          }`}
                          onClick={() => {
                            if (!error.isFixed && !error.isIgnored) {
                              setCurrentErrorIndex(index);
                              scrollToError(index);
                            }
                          }}
                        >
                          <div className="space-y-3">
                            {/* 错误类型和状态 */}
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                {error.isAiSuggestion ? (
                                  <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                                    <Zap className="w-3 h-3 mr-1" />
                                    AI校对
                                  </Badge>
                                ) : (
                                  <Badge variant={getErrorBadgeVariant(error.type, error.severity)}>
                                    {error.type === 'typo' ? '错别字' : 
                                     error.type === 'grammar' ? '语法' : '格式'}
                                  </Badge>
                                )}
                                {error.isFixed && (
                                  <Badge variant="secondary" className="bg-green-100 text-green-800">
                                    <Check className="w-3 h-3 mr-1" />
                                    已修正
                                  </Badge>
                                )}
                                {error.isIgnored && (
                                  <Badge variant="outline" className="bg-gray-100 text-gray-600">
                                    <X className="w-3 h-3 mr-1" />
                                    已忽略
                                  </Badge>
                                )}
                              </div>
                            </div>

                            {/* 修改建议内容 */}
                            {error.isAiSuggestion ? (
                              <div className="text-sm">
                                <div className="text-muted-foreground mb-1">AI优化建议：</div>
                                <div className="bg-blue-50 p-2 rounded text-xs max-h-32 overflow-y-auto">
                                  {error.suggestion.substring(0, 200)}...
                                </div>
                              </div>
                            ) : (
                              <div className="space-y-2">
                                <div className="text-sm">
                                  <div className="flex items-center gap-2">
                                    <span className="bg-red-100 text-red-800 px-2 py-1 rounded text-xs">
                                      {error.text}
                                    </span>
                                    <span className="text-muted-foreground">→</span>
                                    <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs">
                                      {error.suggestion}
                                    </span>
                                  </div>
                                </div>
                                
                                {error.context && (
                                  <div className="text-xs text-muted-foreground bg-gray-50 p-2 rounded">
                                    上下文：{error.context}
                                  </div>
                                )}
                              </div>
                            )}

                            {/* 操作按钮 */}
                            {!error.isFixed && !error.isIgnored && (
                              <div className="flex items-center gap-2 pt-2 border-t">
                                <Button
                                  size="sm"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setCurrentErrorIndex(index);
                                    applyCurrentFix();
                                  }}
                                  disabled={disabled}
                                  className="bg-blue-600 hover:bg-blue-700 text-white text-xs h-7"
                                >
                                  <Check className="w-3 h-3 mr-1" />
                                  修正
                                </Button>
                                
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setCurrentErrorIndex(index);
                                    ignoreCurrentError();
                                  }}
                                  className="text-xs h-7"
                                >
                                  <X className="w-3 h-3 mr-1" />
                                  忽略
                                </Button>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </ScrollArea>
            </div>
          </div>

          {/* 完成状态 */}
          {errors.length > 0 && unprocessedErrors.length === 0 && (
            <div className="border rounded-lg p-4 bg-gradient-to-r from-green-50 to-blue-50">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="font-medium text-green-900">校对完成！</span>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    共修复 {fixedErrors.length} 个错误，忽略 {ignoredErrors.length} 个问题
                  </div>
                </div>
                <Button
                  onClick={() => {
                    onContentChange(correctedContent);
                    onOpenChange(false);
                  }}
                  className="bg-green-600 hover:bg-green-700 text-white"
                >
                  应用所有修改并关闭
                </Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};