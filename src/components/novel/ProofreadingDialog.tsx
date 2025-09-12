import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, AlertTriangle, Loader2, Zap, BookOpen } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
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
  const [useAiProofread, setUseAiProofread] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);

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
    { wrong: '曾今', correct: '曾经' },
    { wrong: '常年累月', correct: '长年累月' },
    { wrong: '承前起后', correct: '承前启后' },
    { wrong: '重蹈复辙', correct: '重蹈覆辙' },
    { wrong: '穿流不息', correct: '川流不息' },
    { wrong: '床第之私', correct: '床笫之私' },
    { wrong: '此地无银', correct: '此地无银' },
    { wrong: '蹉商', correct: '磋商' },
    { wrong: '大有稗益', correct: '大有裨益' },
    { wrong: '带罪力功', correct: '戴罪立功' },
    { wrong: '淡泊名利', correct: '淡泊名利' },
    { wrong: '当常识', correct: '当常识' },
    { wrong: '道歉', correct: '道歉' },
    { wrong: '的确', correct: '的确' },
    { wrong: '地杰人灵', correct: '地灵人杰' },
    { wrong: '颠倒', correct: '颠倒' },
    { wrong: '点缀', correct: '点缀' },
    { wrong: '调皮', correct: '调皮' },
    { wrong: '掉以轻心', correct: '掉以轻心' },
    { wrong: '吊以轻心', correct: '掉以轻心' },
    { wrong: '动辙得咎', correct: '动辄得咎' },
    { wrong: '独当一面', correct: '独当一面' },
    { wrong: '对答如流', correct: '对答如流' },
    { wrong: '对薄公堂', correct: '对簿公堂' },
    { wrong: '恶贯满盈', correct: '恶贯满盈' },
    { wrong: '发奋图强', correct: '发愤图强' },
    { wrong: '烦燥', correct: '烦躁' },
    { wrong: '翻两面三刀', correct: '翻云覆雨' },
    { wrong: '飞扬拔扈', correct: '飞扬跋扈' },
    { wrong: '分道扬镖', correct: '分道扬镳' },
    { wrong: '愤世疾俗', correct: '愤世嫉俗' },
    { wrong: '锋芒毕露', correct: '锋芒毕露' },
    { wrong: '甘败下风', correct: '甘拜下风' },
    { wrong: '甘之如怡', correct: '甘之如饴' },
    { wrong: '竿头直上', correct: '竿头直上' },
    { wrong: '高屋建瓴', correct: '高屋建瓴' },
    { wrong: '功亏一匮', correct: '功亏一篑' },
    { wrong: '鬼域伎俩', correct: '鬼蜮伎俩' },
    { wrong: '汗流夹背', correct: '汗流浃背' },
    { wrong: '和霭可亲', correct: '和蔼可亲' }
  ];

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

      // 如果启用AI校对
      if (useAiProofread && foundErrors.length === 0) {
        // 这里可以集成AI校对功能
        toast.info('AI校对功能开发中...');
      }

      // 按位置排序并去重
      const uniqueErrors = foundErrors.filter((error, index, self) => 
        index === self.findIndex(e => e.position === error.position && e.text === error.text)
      );
      uniqueErrors.sort((a, b) => a.position - b.position);
      
      setErrors(uniqueErrors);
      setCurrentErrorIndex(uniqueErrors.length > 0 ? 0 : -1);
      
      if (uniqueErrors.length === 0) {
        toast.success('恭喜！未发现明显错误');
      } else {
        toast.info(`发现 ${uniqueErrors.length} 个可能的问题`);
      }
      
    } catch (error) {
      console.error('校对出错:', error);
      toast.error('校对过程中出现错误');
    } finally {
      setIsAnalyzing(false);
      setAnalysisProgress(0);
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
          {/* 操作按钮和选项 */}
          <div className="space-y-3">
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
                  <>
                    <BookOpen className="w-3 h-3 mr-1" />
                    重新检测
                  </>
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

            {/* AI校对选项 */}
            <div className="flex items-center gap-2">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={useAiProofread}
                  onChange={(e) => setUseAiProofread(e.target.checked)}
                  className="rounded"
                />
                <Zap className="w-3 h-3" />
                启用AI智能校对（开发中）
              </label>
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
          </div>

          {/* 错误统计和类型分布 */}
          <div className="space-y-2">
            <div className="text-sm text-muted-foreground">
              {isAnalyzing ? (
                '正在检测错别字和语法问题...'
              ) : errors.length > 0 ? (
                `发现 ${errors.length} 个可能的问题`
              ) : (
                '未发现问题'
              )}
            </div>

            {/* 错误类型统计 */}
            {errors.length > 0 && !isAnalyzing && (
              <div className="flex gap-4 text-xs">
                <span className="text-red-600">
                  错别字: {errors.filter(e => e.type === 'typo').length}
                </span>
                <span className="text-yellow-600">
                  语法: {errors.filter(e => e.type === 'grammar').length}
                </span>
                <span className="text-blue-600">
                  格式: {errors.filter(e => e.type === 'style').length}
                </span>
              </div>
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
              <p className="text-lg font-medium text-green-600 mb-2">校对完成！</p>
              <p>未发现明显的错别字或语法问题</p>
              <div className="mt-4 text-xs bg-green-50 p-3 rounded-lg">
                <p>已检查：基础语法规则、常见错别字、标点符号、格式问题</p>
              </div>
            </div>
          )}

          {/* 帮助信息 */}
          {!isAnalyzing && errors.length === 0 && !content && (
            <div className="text-center py-8 text-muted-foreground">
              <BookOpen className="w-12 h-12 mx-auto mb-2" />
              <p>请先选择章节内容进行校对</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};