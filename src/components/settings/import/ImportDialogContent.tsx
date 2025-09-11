
import React, { useState, useCallback, useEffect } from 'react';
import {
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { useKnowledgeBase } from '@/hooks/settings/useKnowledgeBase';
import { useAuth } from '@/hooks/useAuth';
import { ImportedItem, ImportContextType } from './types';
import { Novel } from '@/types/novel';
import { OutlineRule } from '@/types/outline';
import { OutlineFileService } from '@/services/OutlineFileService';
import { TagDimensionsFileService } from '@/services/TagDimensionsFileService';
import { ChapterOutlineService } from '@/services/ChapterOutlineService';
import { parseKnowledgeBaseContent } from '@/utils/knowledgeBaseUtils';
import {
  formatNovelImport,
  formatKnowledgeBaseImport,
  formatTagFileImport,
  formatOutlineFileImport,
  formatOutlineRulesImport,
  formatChapterOutlineFileImport
} from '@/utils/importFormatter';
import ImportSourceSelector from './ImportSourceSelector';
import NovelSelector from './NovelSelector';
import KnowledgeBaseEntrySelector from './KnowledgeBaseEntrySelector';
import TagFilesSelector from './TagFilesSelector';
import OutlineRulesList from './OutlineRulesList';
import OutlineFilesSelector from './OutlineFilesSelector';
import ChapterOutlineFilesSelector from './ChapterOutlineFilesSelector';

interface ImportDialogContentProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onImport: (content: string, type: ImportContextType) => void;
  targetContext: ImportContextType;
}

const ImportDialogContent: React.FC<ImportDialogContentProps> = ({
  open,
  onOpenChange,
  onImport,
  targetContext
}) => {
  const { user } = useAuth();
  const [sourceType, setSourceType] = useState<string>('novel');
  const [selectedItems, setSelectedItems] = useState<ImportedItem[]>([]);
  const [novels, setNovels] = useState<Novel[]>([]);

  // Knowledge Base state and operations
  const { isLoadingKnowledgeBase, knowledgeBaseContent, loadKnowledgeBase } = useKnowledgeBase(user, async () => {});

  // 大纲规则状态
  const [outlineRules, setOutlineRules] = useState<OutlineRule[]>([]);
  const [isLoadingOutlineRules, setIsLoadingOutlineRules] = useState(false);

  // 加载最新的小说数据
  const loadLatestNovels = useCallback(() => {
    try {
      const storedNovels = localStorage.getItem('novels');
      if (storedNovels) {
        const parsedNovels = JSON.parse(storedNovels);
        if (Array.isArray(parsedNovels)) {
          setNovels(parsedNovels);
          console.log('ImportDialogContent: 已加载最新小说数据，数量:', parsedNovels.length);
          console.log('ImportDialogContent: 小说详情:', parsedNovels.map(n => ({
            id: n.id,
            title: n.title,
            summaryLength: n.summary?.length || 0,
            chaptersCount: n.chapters?.length || 0,
            chapters: n.chapters?.map(c => ({ id: c.id, title: c.title, contentLength: c.content?.length || 0 })) || []
          })));
        } else {
          console.warn('ImportDialogContent: 小说数据格式错误');
          setNovels([]);
        }
      } else {
        console.log('ImportDialogContent: 未找到小说数据');
        setNovels([]);
      }
    } catch (error) {
      console.error('ImportDialogContent: 加载小说数据失败:', error);
      setNovels([]);
    }
  }, []);

  // 重置状态
  useEffect(() => {
    if (open) {
      setSelectedItems([]);
      loadLatestNovels(); // 每次打开对话框时都重新加载最新数据
      
      // 根据目标上下文设置默认源类型
      switch (targetContext) {
        case 'tagsContext':
          setSourceType('knowledge-entries');
          break;
        case 'writingContext':
          setSourceType('chapterOutlineFiles');
          break;
        case 'summaryContext':
          setSourceType('novel');
          break;
        case 'outlineContext':
          setSourceType('outlineRules');
          break;
        default:
          setSourceType('novel');
      }
    }
  }, [open, targetContext, loadLatestNovels]);

  // 加载大纲规则
  const loadOutlineRules = useCallback(async () => {
    try {
      setIsLoadingOutlineRules(true);
      const storedRules = localStorage.getItem('currentOutlineRules');
      if (storedRules) {
        const rules = JSON.parse(storedRules);
        setOutlineRules(Array.isArray(rules) ? rules : []);
      } else {
        setOutlineRules([]);
      }
    } catch (error) {
      console.error('加载大纲规则失败:', error);
      setOutlineRules([]);
    } finally {
      setIsLoadingOutlineRules(false);
    }
  }, []);

  // 当需要加载大纲规则时
  useEffect(() => {
    if (targetContext === 'outlineContext' && open) {
      loadOutlineRules();
    }
  }, [targetContext, open, loadOutlineRules]);

  // 加载知识库内容 (只在需要时加载)
  useEffect(() => {
    if (open && user && (sourceType === 'knowledge-entries' || targetContext === 'tagsContext')) {
      loadKnowledgeBase().catch(console.error);
    }
  }, [open, sourceType, targetContext, user]); // 移除 loadKnowledgeBase 依赖避免循环

  const handleItemSelection = (id: string, type: string, label: string) => {
    const isSelected = selectedItems.some(item => item.id === id && item.type === type);

    if (isSelected) {
      setSelectedItems(prev => prev.filter(item => !(item.id === id && item.type === type)));
    } else {
      setSelectedItems(prev => [...prev, { id, type, label }]);
    }
  };

  const handleImport = () => {
    if (selectedItems.length === 0) {
      toast.error('请选择要导入的内容');
      return;
    }

    try {
      let content = '';
      
      if (sourceType === 'novel') {
        // 处理小说库导入 - 使用最新的小说数据
        console.log('开始处理小说库导入，选中项目:', selectedItems);
        console.log('当前小说数据:', novels);
        
        // 处理摘要 - 使用小说ID
        const summaryItems = selectedItems.filter(item => item.type === "summary");
        const summaries: Array<{ title: string; content: string }> = [];
        
        summaryItems.forEach(item => {
          const novel = novels.find(n => n.id === item.id);
          if (novel && novel.summary && novel.summary.trim()) {
            summaries.push({
              title: novel.title,
              content: novel.summary
            });
            console.log(`找到摘要: ${novel.title} (${novel.summary.length}字)`);
          } else {
            console.warn(`未找到摘要或摘要为空: ${item.id}`);
          }
        });

        // 处理章节 - 使用章节ID
        const chapterItems = selectedItems.filter(item => item.type === "chapter");
        const chapters: Array<{ novelTitle: string; title: string; content: string }> = [];
        
        chapterItems.forEach(item => {
          let foundChapter = false;
          novels.forEach(novel => {
            const chapter = novel.chapters.find(c => c.id === item.id);
            if (chapter) {
              chapters.push({
                novelTitle: novel.title,
                title: chapter.title,
                content: chapter.content || ''
              });
              console.log(`找到章节: ${novel.title} - ${chapter.title} (${(chapter.content || '').length}字)`);
              foundChapter = true;
            }
          });
          
          if (!foundChapter) {
            console.warn(`未找到章节: ${item.id}`);
          }
        });

        // 使用改进的格式化函数
        content = formatNovelImport('', '', chapters, summaries);
        
      } else if (sourceType === 'knowledge-entries') {
        // 处理知识库条目导入 - 使用格式化函数
        const selectedEntries = selectedItems.filter(item => item.type === 'knowledge-entry');
        
        if (selectedEntries.length === 0) {
          toast.error('请选择知识库条目');
          return;
        }
        
        const entries = parseKnowledgeBaseContent(knowledgeBaseContent);
        
        if (entries.length === 0) {
          toast.error('知识库内容解析失败');
          return;
        }
        
        const selectedKnowledgeEntries = selectedEntries.map(item => {
          const entryIndex = parseInt(item.id.replace('kb-', ''));
          return entries[entryIndex];
        }).filter(Boolean);

        content = formatKnowledgeBaseImport(selectedKnowledgeEntries);
        
      } else if (sourceType === 'outlineRules') {
        // 处理大纲规则导入 - 使用格式化函数
        const selectedRules = selectedItems
          .filter(item => item.type === 'outline-rule')
          .map(item => {
            const ruleIndex = parseInt(item.id.replace('rule-', ''));
            return outlineRules[ruleIndex];
          })
          .filter(Boolean);

        content = formatOutlineRulesImport(selectedRules);
        
      } else if (sourceType === 'tagFiles') {
        // 处理标签维度文件导入 - 使用格式化函数
        const selectedTagFiles = selectedItems.filter(item => item.type === 'tagfile');
        
        if (selectedTagFiles.length === 0) {
          toast.error('请选择标签维度文件');
          return;
        }
        
        const tagFiles = selectedTagFiles.map(item => {
          const fileId = item.id.replace('tagfile-', '');
          const file = TagDimensionsFileService.getFileById(fileId);
          return file ? {
            name: file.name,
            content: file.content
          } : null;
        }).filter(Boolean) as Array<{ name: string; content: string }>;

        content = formatTagFileImport(tagFiles);
        
      } else if (sourceType === 'outlineFiles') {
        // 处理大纲文件导入 - 使用格式化函数
        const selectedOutlineFiles = selectedItems.filter(item => item.type === 'outline-file');
        
        const outlineFiles = selectedOutlineFiles.map(item => {
          const fileId = item.id.replace('outline-file-', '');
          const file = OutlineFileService.getFileById(fileId);
          return file ? {
            name: file.name,
            content: file.content,
            outlineContent: file.outlineContent
          } : null;
        }).filter(Boolean) as Array<{ name: string; content?: string; outlineContent?: string }>;

        content = formatOutlineFileImport(outlineFiles);
        
      } else if (sourceType === 'outline-rule-files') {
        // 处理大纲规则文件导入 - 使用格式化函数
        const selectedRuleFiles = selectedItems.filter(item => item.type === 'outline-rule-file');
        
        const allRules: OutlineRule[] = [];
        selectedRuleFiles.forEach(item => {
          const fileId = item.id.replace('rule-file-', '');
          const file = OutlineFileService.getFileById(fileId);
          if (file && file.rules) {
            allRules.push(...file.rules);
          }
        });

        content = formatOutlineRulesImport(allRules);
        
      } else if (sourceType === 'chapterOutlineFiles') {
        // 处理章纲文件导入 - 使用格式化函数
        const selectedChapterFiles = selectedItems.filter(item => item.type === 'chapter-outline-file');
        
        const chapterFiles = selectedChapterFiles.map(item => {
          const fileId = item.id.replace('chapter-outline-', '');
          const file = ChapterOutlineService.getFileById(fileId);
          return file ? {
            name: file.name,
            textContent: file.textContent,
            totalChapters: file.totalChapters,
            sourceOutlineName: file.sourceOutlineName
          } : null;
        }).filter(Boolean) as Array<{ name: string; textContent?: string; totalChapters: number; sourceOutlineName?: string }>;

        content = formatChapterOutlineFileImport(chapterFiles);
      }

      if (!content.trim()) {
        toast.error('没有生成任何内容，请检查选择的条目');
        return;
      }

      console.log('格式化后的导入内容长度:', content.length);
      console.log('导入内容预览:', content.substring(0, 200) + '...');
      
      onImport(content, targetContext);
      onOpenChange(false);
      toast.success(`已成功导入 ${selectedItems.length} 个条目`);
    } catch (error) {
      console.error('导入内容失败:', error);
      toast.error('导入内容失败');
    }
  };

  return (
    <div className="space-y-6">
      <DialogHeader>
        <DialogTitle>导入内容到{targetContext === 'tagsContext' ? '标签维度AI上下文环境' : '上下文环境'}</DialogTitle>
      </DialogHeader>

      {/* 导入源选择器 */}
      <ImportSourceSelector
        targetContext={targetContext}
        sourceType={sourceType}
        onSourceChange={setSourceType}
      />

      {/* 内容选择器 */}
      {sourceType === 'novel' && (
        <NovelSelector
          selectedItems={selectedItems}
          onItemSelection={handleItemSelection}
        />
      )}
      
      {sourceType === 'knowledge-entries' && (
        <KnowledgeBaseEntrySelector
          selectedItems={selectedItems}
          onItemSelection={handleItemSelection}
        />
      )}
      
      {sourceType === 'tagFiles' && (
        <TagFilesSelector
          selectedItems={selectedItems}
          onItemSelection={handleItemSelection}
        />
      )}
      
      {sourceType === 'outlineRules' && (
        <OutlineRulesList
          outlineRules={outlineRules}
          isLoading={isLoadingOutlineRules}
          selectedItems={selectedItems}
          onItemSelection={handleItemSelection}
        />
      )}
      
      {sourceType === 'outlineFiles' && (
        <OutlineFilesSelector
          selectedItems={selectedItems}
          onItemSelection={handleItemSelection}
          isForRules={false}
        />
      )}
      
      {sourceType === 'outline-rule-files' && (
        <OutlineFilesSelector
          selectedItems={selectedItems}
          onItemSelection={handleItemSelection}
          isForRules={true}
        />
      )}
      
      {sourceType === 'chapterOutlineFiles' && (
        <ChapterOutlineFilesSelector
          selectedItems={selectedItems}
          onItemSelection={handleItemSelection}
        />
      )}

      <DialogFooter>
        <Button variant="outline" onClick={() => onOpenChange(false)}>
          取消
        </Button>
        <Button 
          onClick={handleImport}
          disabled={selectedItems.length === 0}
        >
          导入选中内容 ({selectedItems.length})
        </Button>
      </DialogFooter>
    </div>
  );
};

export default ImportDialogContent;
