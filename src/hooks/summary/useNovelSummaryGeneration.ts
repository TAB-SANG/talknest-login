/**
 * 小说分层摘要生成Hook
 * 
 * 基于ln函数分段算法生成摘要
 * 支持增量更新和分段重组
 */

import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { NovelSummaryFile, ChapterSummary } from '@/types/summary';
import { NovelSummaryService } from '@/services/NovelSummaryService';
import { 
  getSummarySegmentStrategy, 
  shouldRegenerateSegments,
  parseChapterRange 
} from '@/utils/summarySegmentation';
import { Novel } from '@/types/novel';
import { logAiCall } from '@/utils/aiDebugLogger';
import { getSystemPrompt } from '@/constants/aiSystemPrompts';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface GenerationProgress {
  current: number;
  total: number;
  status: 'generating' | 'success' | 'error';
  currentSegment?: string;
}

export const useNovelSummaryGeneration = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState<GenerationProgress | null>(null);
  const [conversationHistory, setConversationHistory] = useState<Message[]>([]);

  /**
   * 为单个章节范围生成摘要
   */
  const generateSingleSegmentSummary = async (
    novelContent: string,
    chapterRange: string,
    summaryType: 'single-chapter' | 'merged-segment'
  ): Promise<string> => {
    try {
      const { data: { user } } = await supabase.auth.getUser();

      // 记录AI调用日志
      logAiCall({
        aiFunction: 'zhaiyao',
        systemPrompt: getSystemPrompt('zhaiyao'),
        userPrompt: `生成${chapterRange}的${summaryType === 'single-chapter' ? '单章' : '合并'}摘要`,
        contexts: [{
          type: '章节内容',
          content: novelContent
        }],
        requestBody: {
          novelContent,
          userId: user?.id,
          summaryType,
          chapterRange
        }
      });

      const { data, error } = await supabase.functions.invoke('summary_ai', {
        body: {
          novelContent,
          userId: user?.id,
          summaryType,
          chapterRange
        }
      });

      if (error) {
        console.error('AI生成摘要失败:', error);
        throw new Error(error.message || '生成摘要失败');
      }

      if (!data?.summary) {
        throw new Error('未收到生成结果');
      }

      return data.summary;
    } catch (error: any) {
      console.error('生成摘要时出错:', error);
      throw error;
    }
  };

  /**
   * 提取章节范围内的内容
   */
  const extractChapterContent = (
    novel: Novel,
    startChapter: number,
    endChapter: number
  ): string => {
    // Novel的chapters是按照创建顺序的数组，使用索引作为章节号
    const chapters = novel.chapters.slice(startChapter - 1, endChapter);

    return chapters
      .map((ch, index) => `第${startChapter + index}章 ${ch.title}\n${ch.content}`)
      .join('\n\n');
  };

  /**
   * 生成或更新小说的分层摘要
   */
  const generateOrUpdateSummary = useCallback(async (
    novel: Novel,
    forceRegenerate: boolean = false
  ): Promise<NovelSummaryFile | null> => {
    setIsGenerating(true);
    setProgress({ current: 0, total: 0, status: 'generating' });

    try {
      const totalChapters = novel.chapters.length;

      if (totalChapters === 0) {
        throw new Error('小说没有章节内容');
      }

      // 检查是否已存在摘要文件
      let summaryFile = NovelSummaryService.getSummaryFile(novel.id);

      if (!summaryFile) {
        // 创建新摘要文件
        summaryFile = NovelSummaryService.createSummaryFile(
          novel.id,
          novel.title,
          totalChapters
        );
        NovelSummaryService.saveSummaryFile(summaryFile);
        console.log('创建新摘要文件:', summaryFile.id);
      }

      // 检查是否需要重新分段
      const needsResegment = shouldRegenerateSegments(
        summaryFile.currentSegmentStrategy,
        totalChapters
      );

      if (needsResegment || forceRegenerate) {
        console.log('需要重新分段，当前策略:', summaryFile.currentSegmentStrategy, '总章节:', totalChapters);
        
        // 获取新的分段策略
        const strategy = getSummarySegmentStrategy(totalChapters);
        
        setProgress({
          current: 0,
          total: strategy.segments.length,
          status: 'generating'
        });

        // 生成所有分段摘要
        const newSegments: ChapterSummary[] = [];

        for (let i = 0; i < strategy.segments.length; i++) {
          const segment = strategy.segments[i];
          
          setProgress({
            current: i + 1,
            total: strategy.segments.length,
            status: 'generating',
            currentSegment: segment.label
          });

          // 提取该分段的章节内容
          const content = extractChapterContent(novel, segment.start, segment.end);

          // 判断摘要类型
          const summaryType = segment.start === segment.end 
            ? 'single-chapter' 
            : 'merged-segment';

          // 生成摘要
          const summaryContent = await generateSingleSegmentSummary(
            content,
            segment.label,
            summaryType
          );

          newSegments.push({
            chapterRange: segment.label,
            content: summaryContent,
            generatedAt: new Date().toISOString()
          });

          console.log(`完成分段 ${i + 1}/${strategy.segments.length}: ${segment.label}`);
        }

        // 更新摘要文件
        summaryFile = NovelSummaryService.updateSummaryFile(novel.id, {
          generatedUpToChapter: totalChapters,
          totalChapters,
          currentSegmentStrategy: strategy.strategyId,
          segments: newSegments
        });

        toast.success(`摘要生成完成，共 ${newSegments.length} 段`);
      } else {
        // 增量更新：仅生成新章节的摘要
        const missingChapters = totalChapters - summaryFile.generatedUpToChapter;

        if (missingChapters > 0) {
          console.log('增量更新摘要，新增章节:', missingChapters);

          // 获取当前分段策略
          const strategy = getSummarySegmentStrategy(totalChapters);

          // 找出需要更新的分段
          const updatedSegments = [...summaryFile.segments];

          for (const segment of strategy.segments) {
            // 检查该分段是否包含新章节
            const range = parseChapterRange(segment.label);
            if (!range) continue;

            if (range.end > summaryFile.generatedUpToChapter) {
              // 该分段包含新章节，需要重新生成
              const content = extractChapterContent(novel, range.start, range.end);
              const summaryType = range.start === range.end 
                ? 'single-chapter' 
                : 'merged-segment';

              const summaryContent = await generateSingleSegmentSummary(
                content,
                segment.label,
                summaryType
              );

              // 更新或添加分段
              const existingIndex = updatedSegments.findIndex(
                s => s.chapterRange === segment.label
              );

              if (existingIndex !== -1) {
                updatedSegments[existingIndex] = {
                  chapterRange: segment.label,
                  content: summaryContent,
                  generatedAt: new Date().toISOString()
                };
              } else {
                updatedSegments.push({
                  chapterRange: segment.label,
                  content: summaryContent,
                  generatedAt: new Date().toISOString()
                });
              }

              console.log('更新分段:', segment.label);
            }
          }

          // 保存更新
          summaryFile = NovelSummaryService.updateSummaryFile(novel.id, {
            generatedUpToChapter: totalChapters,
            totalChapters,
            segments: updatedSegments
          });

          toast.success('摘要已更新');
        } else {
          console.log('摘要已是最新，无需更新');
          toast.info('摘要已是最新');
        }
      }

      setProgress({ current: 0, total: 0, status: 'success' });
      return summaryFile;
    } catch (error: any) {
      console.error('生成摘要失败:', error);
      setProgress({ current: 0, total: 0, status: 'error' });
      toast.error(error.message || '生成摘要失败');
      return null;
    } finally {
      setIsGenerating(false);
    }
  }, []);

  /**
   * 获取小说的摘要内容（用于上下文组装）
   */
  const getSummaryContent = useCallback((novelId: string): string => {
    const summaryFile = NovelSummaryService.getSummaryFile(novelId);

    if (!summaryFile || summaryFile.segments.length === 0) {
      return '';
    }

    // 按章节范围排序分段
    const sortedSegments = [...summaryFile.segments].sort((a, b) => {
      const rangeA = parseChapterRange(a.chapterRange);
      const rangeB = parseChapterRange(b.chapterRange);
      
      if (!rangeA || !rangeB) return 0;
      return rangeA.start - rangeB.start;
    });

    // 格式化摘要内容
    return sortedSegments
      .map(seg => `【${seg.chapterRange}】\n${seg.content}`)
      .join('\n\n');
  }, []);

  /**
   * 检查摘要是否存在且最新
   */
  const checkSummaryStatus = useCallback((
    novelId: string,
    currentTotalChapters: number
  ): {
    exists: boolean;
    isUpToDate: boolean;
    needsUpdate: boolean;
    missingChapters: number;
  } => {
    const summaryFile = NovelSummaryService.getSummaryFile(novelId);

    if (!summaryFile) {
      return {
        exists: false,
        isUpToDate: false,
        needsUpdate: true,
        missingChapters: currentTotalChapters
      };
    }

    const missingChapters = currentTotalChapters - summaryFile.generatedUpToChapter;
    const isUpToDate = missingChapters === 0;

    return {
      exists: true,
      isUpToDate,
      needsUpdate: !isUpToDate,
      missingChapters: Math.max(0, missingChapters)
    };
  }, []);

  /**
   * 继续对话
   */
  const continueConversation = useCallback(async (message: string, novelId: string) => {
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: message,
      timestamp: new Date()
    };
    setConversationHistory(prev => [...prev, userMessage]);

    setIsGenerating(true);
    try {
      const summaryContent = getSummaryContent(novelId);

      logAiCall({
        aiFunction: 'zhaiyao',
        systemPrompt: getSystemPrompt('zhaiyao'),
        userPrompt: message,
        contexts: [
          ...conversationHistory.map(m => ({
            type: `对话-${m.role}`,
            content: m.content
          })),
          {
            type: '当前摘要',
            content: summaryContent
          }
        ],
        requestBody: {
          prompt: message,
          currentSummary: summaryContent,
          conversationHistory: conversationHistory.map(m => ({
            role: m.role,
            content: m.content
          }))
        }
      });

      const { data, error } = await supabase.functions.invoke('zhaiyao_ai', {
        body: {
          prompt: message,
          currentSummary: summaryContent,
          conversationHistory: conversationHistory.map(m => ({
            role: m.role,
            content: m.content
          }))
        }
      });

      if (error) throw error;

      const assistantMessage: Message = {
        id: Date.now().toString(),
        role: 'assistant',
        content: data.content || data.summary,
        timestamp: new Date()
      };
      setConversationHistory(prev => [...prev, assistantMessage]);
      toast.success('回复生成成功');
    } catch (error: any) {
      toast.error(error.message || '继续对话失败');
    } finally {
      setIsGenerating(false);
    }
  }, [conversationHistory, getSummaryContent]);

  return {
    isGenerating,
    progress,
    generateOrUpdateSummary,
    getSummaryContent,
    checkSummaryStatus,
    conversationHistory,
    continueConversation,
  };
};
