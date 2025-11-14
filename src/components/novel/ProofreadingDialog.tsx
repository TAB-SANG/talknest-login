import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, AlertTriangle, Loader2, Zap, BookOpen, ChevronLeft, ChevronRight, X, Check } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useSettings } from '@/contexts/SettingsContext';
import { logAiCall } from '@/utils/aiDebugLogger';
import { getSystemPrompt } from '@/constants/aiSystemPrompts';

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
  const { settings } = useSettings();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errors, setErrors] = useState<ProofreadingError[]>([]);
  const [currentErrorIndex, setCurrentErrorIndex] = useState(-1);
  const [useAiProofread, setUseAiProofread] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [correctedContent, setCorrectedContent] = useState(content);
  const contentRef = useRef<HTMLDivElement>(null);

  // 优化的错别字检测字典 - 使用词边界匹配
  const commonTypos = [
    { wrong: '即然', correct: '既然' },
    { wrong: '因该', correct: '应该' },
    { wrong: '暗然', correct: '黯然' },
    { wrong: '按装', correct: '安装' },
    { wrong: '报怨', correct: '抱怨' },
    { wrong: '倍受', correct: '备受' },
    { wrong: '变本加利', correct: '变本加厉' },
    { wrong: '病入膏盲', correct: '病入膏肓' },
    { wrong: '不径而走', correct: '不胫而走' },
    { wrong: '不加思索', correct: '不假思索' },
    { wrong: '曾今', correct: '曾经' }
  ];

  // 计算文本相似度
  const calculateTextSimilarity = (text1: string, text2: string): number => {
    if (text1 === text2) return 1;
    
    const len1 = text1.length;
    const len2 = text2.length;
    const maxLen = Math.max(len1, len2);
    
    if (maxLen === 0) return 1;
    
    // 简单的相似度计算：基于字符差异
    let differences = 0;
    const minLen = Math.min(len1, len2);
    
    for (let i = 0; i < minLen; i++) {
      if (text1[i] !== text2[i]) {
        differences++;
      }
    }
    
    differences += Math.abs(len1 - len2);
    return 1 - (differences / maxLen);
  };

  // AI校对功能
  const performAiProofreading = async (text: string) => {
    if (!user) {
      toast.error('请先登录');
      return null;
    }

    // 记录AI调用日志 - 使用开发者面板中的系统提示词
    const systemPrompt = settings?.systemPrompts?.polish || getSystemPrompt('jiaodui', { proofreadingType: 'conservative' });
    const contexts = [
      {
        type: '待校对内容',
        content: text
      }
    ];
    
    logAiCall({
      aiFunction: 'jiaodui',
      systemPrompt,
      contexts,
      userPrompt: '请保守地校对，只修正明显的错别字和语法错误',
      requestBody: {
        content: text,
        proofreadingType: 'conservative',
        userId: user.id,
        systemPrompt,
        additionalRequirements: '请保守地校对，只修正明显的错别字和语法错误，保持原文风格和表达方式不变。如无明显错误请保持原文不变。'
      }
    });

    try {
      const { data, error } = await supabase.functions.invoke('jiaodui_ai', {
        body: {
          content: text,
          proofreadingType: 'conservative',
          userId: user.id,
          additionalRequirements: '请保守地校对，只修正明显的错别字和语法错误，保持原文风格和表达方式不变。如无明显错误请保持原文不变。'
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

      // 检测常见错别字 - 使用词边界确保准确匹配
      setAnalysisProgress(20);
      commonTypos.forEach((typo, typoIndex) => {
        // 使用精确匹配，避免误匹配
        const regex = new RegExp(typo.wrong, 'g');
        const matches = Array.from(content.matchAll(regex));
        matches.forEach((match) => {
          if (match.index !== undefined) {
            const contextStart = Math.max(0, match.index - 15);
            const contextEnd = Math.min(content.length, match.index + match[0].length + 15);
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
        progress = 20 + (typoIndex / commonTypos.length) * 50;
        setAnalysisProgress(progress);
      });

      // 只检测明显的重复标点符号（3个或更多）
      setAnalysisProgress(70);
      const punctuationPattern = /([。！？，；：])\1{3,}/g;
      const punctuationMatches = Array.from(content.matchAll(punctuationPattern));
      punctuationMatches.forEach((match) => {
        if (match.index !== undefined) {
          const contextStart = Math.max(0, match.index - 15);
          const contextEnd = Math.min(content.length, match.index + match[0].length + 15);
          const context = content.substring(contextStart, contextEnd);
          
          foundErrors.push({
            type: 'style',
            text: match[0],
            suggestion: match[1],
            position: match.index,
            context: context,
            severity: 'low'
          });
        }
      });

      // 检测明显的多余空格（3个或更多空格）
      setAnalysisProgress(80);
      const spacePattern = /([\u4e00-\u9fff])\s{3,}([\u4e00-\u9fff])/g;
      const spaceMatches = Array.from(content.matchAll(spacePattern));
      spaceMatches.forEach((match) => {
        if (match.index !== undefined) {
          const contextStart = Math.max(0, match.index - 15);
          const contextEnd = Math.min(content.length, match.index + match[0].length + 15);
          const context = content.substring(contextStart, contextEnd);
          
          foundErrors.push({
            type: 'style',
            text: match[0],
            suggestion: match[1] + match[2],
            position: match.index,
            context: context,
            severity: 'low'
          });
        }
      });

      setAnalysisProgress(85);

      // 如果启用AI校对，将AI结果作为额外的错误添加
      if (useAiProofread) {
        try {
          setAnalysisProgress(90);
          toast.info('正在进行AI保守校对...');
          const aiResult = await performAiProofreading(content);
          if (aiResult && aiResult.proofreadContent) {
            // 计算文本差异程度
            const similarity = calculateTextSimilarity(content, aiResult.proofreadContent);
            // 只有当差异较小且有实际改进时才建议
            if (similarity > 0.95 && aiResult.proofreadContent !== content) {
              foundErrors.push({
                type: 'style',
                text: content,
                suggestion: aiResult.proofreadContent,
                position: 0,
                context: 'AI保守校对建议（仅修正明显错误）',
                severity: 'medium',
                isAiSuggestion: true
              });
              toast.success('AI校对完成！');
            } else if (similarity <= 0.95) {
              toast.info('AI检测到大幅修改，可能存在误判，已跳过此建议');
            } else {
              toast.success('AI校对完成，未发现需要修正的问题');
            }
          }
        } catch (error) {
          console.error('AI校对失败:', error);
          toast.error('AI校对失败: ' + (error.message || '请稍后重试'));
        }
      }

      setAnalysisProgress(100);

      // 按位置排序并去重
      const uniqueErrors = foundErrors.filter((error, index, self) => 
        index === self.findIndex(e => e.position === error.position && e.text === error.text)
      );
      uniqueErrors.sort((a, b) => a.position - b.position);
      
      setErrors(uniqueErrors);
      setCorrectedContent(content);
      
      if (uniqueErrors.length === 0) {
        toast.success('恭喜！未发现明显错误');
      } else {
        const firstErrorIndex = findNextUnprocessedError(0);
        setCurrentErrorIndex(firstErrorIndex);
        toast.info(`发现 ${uniqueErrors.length} 个可能的问题，开始逐个检查`);
        if (firstErrorIndex !== -1) {
          setTimeout(() => scrollToError(firstErrorIndex), 100);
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
    
    // 确保位置在有效范围内
    if (actualPosition >= 0 && actualPosition + error.text.length <= newContent.length) {
      newContent = 
        newContent.substring(0, actualPosition) +
        error.suggestion +
        newContent.substring(actualPosition + error.text.length);
      
      setCorrectedContent(newContent);
    }
    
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
    if (contentRef.current && errors[errorIndex] && !errors[errorIndex].isAiSuggestion) {
      setTimeout(() => {
        const errorElement = contentRef.current?.querySelector(`[data-error-index="${errorIndex}"]`);
        if (errorElement) {
          // 滚动到错误位置
          errorElement.scrollIntoView({ 
            behavior: 'smooth', 
            block: 'center', 
            inline: 'nearest' 
          });
          
          // 添加脉冲高亮效果
          errorElement.classList.add('animate-pulse', 'ring-2', 'ring-yellow-400', 'ring-opacity-75');
          setTimeout(() => {
            errorElement.classList.remove('animate-pulse', 'ring-2', 'ring-yellow-400', 'ring-opacity-75');
          }, 1500);
        }
      }, 200);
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
        if (appliedError.position < error.position && appliedError.isFixed && !appliedError.isAiSuggestion) {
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
        ${error.isFixed ? 'bg-green-100 text-green-700 border border-green-300' : 
          error.isIgnored ? 'bg-gray-100 text-gray-500 border border-gray-300' :
          isCurrentError ? 'bg-yellow-100 text-yellow-800 border-2 border-yellow-400 shadow-md' : 
          'bg-red-100 text-red-700 border border-red-300 hover:bg-red-200'}
        px-1 py-0.5 rounded transition-all duration-200 cursor-pointer inline-block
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

    // 添加剩余的文本
    if (lastIndex < correctedContent.length) {
      elements.push(
        <span key={`text-end`}>
          {correctedContent.substring(lastIndex)}
        </span>
      );
    }

    return <div className="whitespace-pre-wrap text-sm leading-relaxed">{elements}</div>;
  };

  // 统计数据
  const totalErrors = errors.length;
  const fixedErrors = errors.filter(e => e.isFixed);
  const ignoredErrors = errors.filter(e => e.isIgnored);
  const unprocessedErrors = errors.filter(e => !e.isFixed && !e.isIgnored);

  // 开始分析时重置内容
  useEffect(() => {
    if (open) {
      setCorrectedContent(content);
      setErrors([]);
      setCurrentErrorIndex(-1);
    }
  }, [open, content]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-7xl h-[85vh] p-0">
        <DialogHeader className="px-6 py-4 border-b shrink-0">
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-lg font-semibold">AI智能校对</DialogTitle>
              <div className="text-sm text-muted-foreground">
                检查错别字、语法错误和格式问题
              </div>
            </div>
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 text-sm">
                <Switch
                  checked={useAiProofread}
                  onCheckedChange={setUseAiProofread}
                />
                启用AI深度校对
              </label>
              <Button 
                onClick={performProofreading} 
                disabled={isAnalyzing || disabled}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    分析中...
                  </>
                ) : (
                  '开始校对'
                )}
              </Button>
            </div>
          </div>
          
          {isAnalyzing && (
            <div className="mt-3">
              <Progress value={analysisProgress} className="h-2" />
              <div className="text-xs text-muted-foreground mt-1">
                正在分析文本... {Math.round(analysisProgress)}%
              </div>
            </div>
          )}
        </DialogHeader>

        <div className="flex-1 flex min-h-0">
          {/* 左侧：正文显示 */}
          <div className="flex-1 flex flex-col border-r min-h-0">
            <div className="px-4 py-2 border-b bg-gray-50 shrink-0">
              <div className="flex items-center justify-between">
                <div className="text-sm font-medium">正文内容</div>
                {totalErrors > 0 && (
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={goToPrevError}
                      disabled={currentErrorIndex <= 0 || findPrevUnprocessedError(currentErrorIndex - 1) === -1}
                      className="h-7 w-7 p-0"
                    >
                      <ChevronLeft className="w-3 h-3" />
                    </Button>
                    <span className="text-xs text-muted-foreground">
                      {currentErrorIndex >= 0 ? currentErrorIndex + 1 : 0} / {totalErrors}
                    </span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={goToNextError}
                      disabled={currentErrorIndex >= totalErrors - 1 || findNextUnprocessedError(currentErrorIndex + 1) === -1}
                      className="h-7 w-7 p-0"
                    >
                      <ChevronRight className="w-3 h-3" />
                    </Button>
                  </div>
                )}
              </div>
            </div>
            <div className="flex-1 min-h-0 overflow-hidden">
              <ScrollArea className="h-full">
                <div ref={contentRef} className="p-4">
                  {renderHighlightedContent()}
                </div>
              </ScrollArea>
            </div>
          </div>

          {/* 右侧：修改建议 */}
          <div className="w-96 flex flex-col min-h-0">
            <div className="px-4 py-2 border-b bg-gray-50 shrink-0">
              <div className="text-sm font-medium">修改建议</div>
              {totalErrors > 0 && (
                <div className="text-xs text-muted-foreground mt-1">
                  共发现 {totalErrors} 个问题，已修复 {fixedErrors.length} 个，已忽略 {ignoredErrors.length} 个
                </div>
              )}
            </div>
            
            <div className="flex-1 min-h-0 overflow-hidden">
              <ScrollArea className="h-full">
                <div className="p-4">
                  {totalErrors === 0 && !isAnalyzing ? (
                    <div className="text-center text-muted-foreground py-8">
                      <CheckCircle className="w-12 h-12 mx-auto mb-2 text-green-500" />
                      <div>暂无校对问题</div>
                      <div className="text-xs mt-1">点击"开始校对"检查文本</div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {errors.map((error, index) => {
                        if (error.isAiSuggestion) {
                          return (
                            <div
                              key={index}
                              className={`p-3 rounded-lg border-2 transition-all duration-200 ${
                                index === currentErrorIndex
                                  ? 'border-blue-400 bg-blue-50'
                                  : 'border-gray-200 bg-white hover:border-gray-300'
                              }`}
                            >
                              <div className="flex items-center justify-between mb-2">
                                <Badge variant="outline" className="bg-blue-100 text-blue-700 border-blue-300">
                                  <Zap className="w-3 h-3 mr-1" />
                                  AI智能建议
                                </Badge>
                                <div className="flex gap-1">
                                  <Button
                                    size="sm"
                                    onClick={() => {
                                      setCurrentErrorIndex(index);
                                      applyCurrentFix();
                                    }}
                                    className="h-6 px-2 text-xs bg-blue-600 hover:bg-blue-700"
                                  >
                                    <Check className="w-3 h-3 mr-1" />
                                    采用
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => {
                                      setCurrentErrorIndex(index);
                                      ignoreCurrentError();
                                    }}
                                    className="h-6 px-2 text-xs"
                                  >
                                    <X className="w-3 h-3 mr-1" />
                                    忽略
                                  </Button>
                                </div>
                              </div>
                              <div className="text-sm text-gray-600">
                                AI建议对全文进行优化，提升语言表达质量
                              </div>
                            </div>
                          );
                        }

                        return (
                          <div
                            key={index}
                            className={`p-3 rounded-lg border transition-all duration-200 cursor-pointer ${
                              index === currentErrorIndex
                                ? 'border-red-400 bg-red-50 shadow-md'
                                : error.isFixed
                                ? 'border-green-300 bg-green-50'
                                : error.isIgnored
                                ? 'border-gray-300 bg-gray-50'
                                : 'border-gray-200 bg-white hover:border-gray-300'
                            }`}
                            onClick={() => {
                              setCurrentErrorIndex(index);
                              setTimeout(() => scrollToError(index), 100);
                            }}
                          >
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-2">
                                <Badge 
                                  variant="outline" 
                                  className={
                                    error.type === 'typo' 
                                      ? 'bg-red-100 text-red-700 border-red-300' 
                                      : error.type === 'grammar'
                                      ? 'bg-orange-100 text-orange-700 border-orange-300'
                                      : 'bg-blue-100 text-blue-700 border-blue-300'
                                  }
                                >
                                  {error.type === 'typo' && <AlertTriangle className="w-3 h-3 mr-1" />}
                                  {error.type === 'grammar' && <BookOpen className="w-3 h-3 mr-1" />}
                                  {error.type === 'style' && <Zap className="w-3 h-3 mr-1" />}
                                  {error.type === 'typo' ? '错别字' : error.type === 'grammar' ? '语法' : '样式'}
                                </Badge>
                                {error.isFixed && (
                                  <Badge variant="outline" className="bg-green-100 text-green-700 border-green-300">
                                    <CheckCircle className="w-3 h-3 mr-1" />
                                    已修复
                                  </Badge>
                                )}
                                {error.isIgnored && (
                                  <Badge variant="outline" className="bg-gray-100 text-gray-600 border-gray-300">
                                    <X className="w-3 h-3 mr-1" />
                                    已忽略
                                  </Badge>
                                )}
                              </div>
                              {!error.isFixed && !error.isIgnored && (
                                <div className="flex gap-1">
                                  <Button
                                    size="sm"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setCurrentErrorIndex(index);
                                      applyCurrentFix();
                                    }}
                                    className="h-6 px-2 text-xs bg-green-600 hover:bg-green-700"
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
                                    className="h-6 px-2 text-xs"
                                  >
                                    <X className="w-3 h-3 mr-1" />
                                    忽略
                                  </Button>
                                </div>
                              )}
                            </div>
                            <div className="text-sm space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="text-red-600 font-medium">原文：</span>
                                <span className="bg-red-100 px-2 py-1 rounded text-red-800">{error.text}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-green-600 font-medium">建议：</span>
                                <span className="bg-green-100 px-2 py-1 rounded text-green-800">{error.suggestion}</span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </ScrollArea>
            </div>
          </div>
        </div>

        {/* 完成状态 */}
        {errors.length > 0 && unprocessedErrors.length === 0 && (
          <div className="border-t p-4 bg-gradient-to-r from-green-50 to-blue-50">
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
      </DialogContent>
    </Dialog>
  );
};