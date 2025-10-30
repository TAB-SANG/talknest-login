import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Input } from '@/components/ui/input';
import { FileText, Database, Tag, BookOpen, Layers, Cog, Settings, Package, BookmarkMinus, Copy, ChevronDown, ChevronRight, Info } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { cn } from '@/lib/utils';
import { Novel } from '@/types/novel';
import { OutlineFile } from '@/types/outline';
import { TagDimensionsFile } from '@/types/tagDimensionsFile';
import { ChapterOutlineFile } from '@/types/outline';
import { SimpleRuleFile } from '@/types/simpleRule';
import { OutlineFileService } from '@/services/OutlineFileService';
import { TagDimensionsFileService } from '@/services/TagDimensionsFileService';
import { ChapterOutlineService } from '@/services/ChapterOutlineService';
import { SimpleRuleService } from '@/services/SimpleRuleService';
import { MaterialService, MaterialFile, OriginalMaterialFile } from '@/services/MaterialService';
import { SummaryService, SummaryFile } from '@/services/SummaryService';
import { SummaryOriginalService } from '@/services/SummaryOriginalService';
import { ImitationService, ImitationFile } from '@/services/ImitationService';
import { ImitationOriginalService, ImitationOriginalFile } from '@/services/ImitationOriginalService';
import { DetailedOutlineFileService } from '@/services/DetailedOutlineFileService';
import { useKnowledgeBase } from '@/hooks/settings/useKnowledgeBase';
import { useAuth } from '@/hooks/useAuth';
import { parseKnowledgeBaseContent } from '@/utils/knowledgeBaseUtils';

interface ContextItem {
  id: string;
  type: string;
  name: string;
  description?: string;
  content?: string;
}

export type ContextType = 'outline-rules' | 'detailed-rules' | 'chapter-rules' | 'novel' | 'outline' | 'detailed' | 'chapter' | 'material' | 'summary' | 'imitation';

// 固定的标签页顺序（不包含规则类型，规则在各自类型内部访问）
const FIXED_TAB_ORDER: ContextType[] = [
  'novel',      // 小说
  'outline',    // 大纲
  'detailed',   // 细纲
  'chapter',    // 章纲
  'material',   // 素材
  'summary',    // 摘要
  'imitation'   // 仿写
];

export interface RecommendedContext {
  type: ContextType;
  side?: 'left' | 'right';  // 左侧(原文/规则) 或 右侧(生成文件)
  hint?: string;             // 提示文字
}

interface GenerationConfig {
  // 大纲库配置
  outlineWordCount?: number; // 3000-5000
  // 章纲库配置
  chapterCount?: number; // 1-1000
  // 素材库配置
  materialWordCount?: number; // 1000-5000
  // 仿写库配置
  imitationWordsPerChapter?: number; // 1000-4000
  imitationTotalChapters?: number; // 1-100
}

interface UniversalContextSelectorProps {
  onContextChange: (contexts: ContextItem[]) => void;
  selectedContexts: ContextItem[];
  availableTypes: ContextType[];
  libraryType: 'outline' | 'detailed' | 'chapter' | 'material' | 'summary' | 'imitation';
  recommendedContexts?: RecommendedContext[];  // 新增推荐配置
  refreshTrigger?: number;  // 新增刷新触发器
  config?: GenerationConfig; // 生成配置
  onConfigChange?: (config: GenerationConfig) => void; // 配置变更回调
}

const UniversalContextSelector: React.FC<UniversalContextSelectorProps> = ({
  onContextChange,
  selectedContexts,
  availableTypes,
  libraryType,
  recommendedContexts = [],
  refreshTrigger = 0,
  config = {},
  onConfigChange
}) => {
  // 配置状态
  const [outlineWordCount, setOutlineWordCount] = useState(config.outlineWordCount || 4000);
  const [chapterCount, setChapterCount] = useState(config.chapterCount || 100);
  const [materialWordCount, setMaterialWordCount] = useState(config.materialWordCount || 3000);
  const [imitationWordsPerChapter, setImitationWordsPerChapter] = useState(config.imitationWordsPerChapter || 2000);
  const [imitationTotalChapters, setImitationTotalChapters] = useState(config.imitationTotalChapters || 10);

  // 当配置变化时通知父组件
  useEffect(() => {
    if (onConfigChange) {
      onConfigChange({
        outlineWordCount,
        chapterCount,
        materialWordCount,
        imitationWordsPerChapter,
        imitationTotalChapters
      });
    }
  }, [outlineWordCount, chapterCount, materialWordCount, imitationWordsPerChapter, imitationTotalChapters, onConfigChange]);
  // 按固定顺序排序可用类型
  const sortedAvailableTypes = React.useMemo(() => {
    return [...availableTypes].sort((a, b) => {
      const indexA = FIXED_TAB_ORDER.indexOf(a);
      const indexB = FIXED_TAB_ORDER.indexOf(b);
      // 如果不在固定顺序中，放到最后
      if (indexA === -1) return 1;
      if (indexB === -1) return -1;
      return indexA - indexB;
    });
  }, [availableTypes]);
  const { user } = useAuth();
  const [novels, setNovels] = useState<Novel[]>([]);
  const [outlineFiles, setOutlineFiles] = useState<OutlineFile[]>([]);
  const [tagFiles, setTagFiles] = useState<TagDimensionsFile[]>([]);
  const [chapterFiles, setChapterFiles] = useState<ChapterOutlineFile[]>([]);
  const [knowledgeEntries, setKnowledgeEntries] = useState<any[]>([]);
  const [outlineRules, setOutlineRules] = useState<SimpleRuleFile[]>([]);
  const [detailedRules, setDetailedRules] = useState<SimpleRuleFile[]>([]);
  const [chapterRules, setChapterRules] = useState<SimpleRuleFile[]>([]);
  const [materialFiles, setMaterialFiles] = useState<MaterialFile[]>([]);
  const [materialOriginalFiles, setMaterialOriginalFiles] = useState<OriginalMaterialFile[]>([]);
  const [summaryFiles, setSummaryFiles] = useState<SummaryFile[]>([]);
  const [summaryOriginalNovels, setSummaryOriginalNovels] = useState<Novel[]>([]);
  const [imitationFiles, setImitationFiles] = useState<ImitationFile[]>([]);
  const [imitationOriginalFiles, setImitationOriginalFiles] = useState<ImitationOriginalFile[]>([]);
  const [detailedOutlineFiles, setDetailedOutlineFiles] = useState<OutlineFile[]>([]);
  const [activeTab, setActiveTab] = useState('');
  const [expandedNovels, setExpandedNovels] = useState<Set<string>>(new Set());
  const [selectedChapters, setSelectedChapters] = useState<Set<string>>(new Set());

  const { knowledgeBaseContent, loadKnowledgeBase } = useKnowledgeBase(user, async () => {});

  // 设置默认激活的选项卡
  useEffect(() => {
    if (availableTypes.length > 0 && !activeTab) {
      if (availableTypes.includes('outline-rules')) {
        setActiveTab('outline-rules');
      } else if (availableTypes.includes('detailed-rules')) {
        setActiveTab('detailed-rules');
      } else if (availableTypes.includes('chapter-rules')) {
        setActiveTab('chapter-rules');
      } else if (availableTypes.includes('novel')) {
        setActiveTab('novel');
      } else {
        setActiveTab(availableTypes[0]);
      }
    }
  }, [availableTypes, activeTab]);

  // 加载数据
  useEffect(() => {
    // 加载小说
    if (availableTypes.includes('novel')) {
      try {
        const storedNovels = localStorage.getItem('novels');
        if (storedNovels) {
          setNovels(JSON.parse(storedNovels));
        }
      } catch (error) {
        console.error('加载小说失败:', error);
      }
    }

    // 加载大纲文件（生成的大纲文本文件）
    if (availableTypes.includes('outline')) {
      try {
        const files = OutlineFileService.getAllOutlineTextFiles();
        setOutlineFiles(files);
      } catch (error) {
        console.error('加载大纲文件失败:', error);
      }
    }

    // 加载标签文件（细纲）
    if (availableTypes.includes('detailed')) {
      try {
        const files = TagDimensionsFileService.getAllFiles();
        setTagFiles(files);
      } catch (error) {
        console.error('加载标签文件失败:', error);
      }
    }

    // 加载章纲文件
    if (availableTypes.includes('chapter')) {
      try {
        const files = ChapterOutlineService.getAllFiles();
        setChapterFiles(files);
      } catch (error) {
        console.error('加载章纲文件失败:', error);
      }
    }

    // 加载大纲规则
    if (availableTypes.includes('outline-rules')) {
      try {
        const files = SimpleRuleService.getSortedRuleFiles('outline');
        setOutlineRules(files);
      } catch (error) {
        console.error('加载大纲规则失败:', error);
      }
    }

    // 加载细纲规则
    if (availableTypes.includes('detailed-rules')) {
      try {
        const files = SimpleRuleService.getSortedRuleFiles('detailed');
        setDetailedRules(files);
      } catch (error) {
        console.error('加载细纲规则失败:', error);
      }
    }

    // 加载章纲规则
    if (availableTypes.includes('chapter-rules')) {
      try {
        const files = SimpleRuleService.getSortedRuleFiles('chapter');
        setChapterRules(files);
      } catch (error) {
        console.error('加载章纲规则失败:', error);
      }
    }

    // 加载素材文件
    if (availableTypes.includes('material')) {
      try {
        const files = MaterialService.getAllFiles();
        const originalFiles = MaterialService.getAllOriginalFiles();
        setMaterialFiles(files);
        setMaterialOriginalFiles(originalFiles);
      } catch (error) {
        console.error('加载素材文件失败:', error);
      }
    }

    // 加载摘要文件
    if (availableTypes.includes('summary')) {
      try {
        const files = SummaryService.getAllFiles();
        setSummaryFiles(files);
        // 加载原文件（小说）
        const storedNovels = localStorage.getItem('novels');
        if (storedNovels) {
          setSummaryOriginalNovels(JSON.parse(storedNovels));
        }
      } catch (error) {
        console.error('加载摘要文件失败:', error);
      }
    }

    // 加载仿写文件
    if (availableTypes.includes('imitation')) {
      try {
        const files = ImitationService.getAllFiles();
        setImitationFiles(files);
        // 加载仿写原文件
        const originalFiles = ImitationOriginalService.getAllFiles();
        setImitationOriginalFiles(originalFiles);
      } catch (error) {
        console.error('加载仿写文件失败:', error);
      }
    }

    // 加载细纲生成文件
    if (availableTypes.includes('detailed')) {
      try {
        const detailedFiles = DetailedOutlineFileService.getAllFiles();
        setDetailedOutlineFiles(detailedFiles);
      } catch (error) {
        console.error('加载细纲生成文件失败:', error);
      }
    }

    // 加载知识库 (只在用户存在且availableTypes包含相关类型时加载)
    if (user && (availableTypes.includes('outline') || availableTypes.includes('detailed') || availableTypes.includes('chapter') || availableTypes.includes('material') || availableTypes.includes('summary') || availableTypes.includes('imitation'))) {
      loadKnowledgeBase().catch(console.error);
    }
  }, [availableTypes, user, refreshTrigger]); // 添加 refreshTrigger 依赖

  // 解析知识库内容
  useEffect(() => {
    if (knowledgeBaseContent) {
      try {
        const entries = parseKnowledgeBaseContent(knowledgeBaseContent);
        setKnowledgeEntries(entries);
      } catch (error) {
        console.error('解析知识库内容失败:', error);
      }
    }
  }, [knowledgeBaseContent]);

  const handleItemToggle = (item: ContextItem, checked: boolean) => {
    let newContexts: ContextItem[];
    
    if (checked) {
      newContexts = [...selectedContexts, item];
    } else {
      newContexts = selectedContexts.filter(ctx => 
        !(ctx.id === item.id && ctx.type === item.type)
      );
    }
    
    onContextChange(newContexts);
  };

  const toggleNovelExpand = (novelId: string) => {
    setExpandedNovels(prev => {
      const newSet = new Set(prev);
      if (newSet.has(novelId)) {
        newSet.delete(novelId);
      } else {
        newSet.add(novelId);
      }
      return newSet;
    });
  };

  const handleChapterToggle = (chapterId: string, checked: boolean, novelId: string, chapterTitle: string, chapterContent: string) => {
    const newSelectedChapters = new Set(selectedChapters);
    if (checked) {
      newSelectedChapters.add(chapterId);
    } else {
      newSelectedChapters.delete(chapterId);
    }
    setSelectedChapters(newSelectedChapters);

    handleItemToggle({
      id: chapterId,
      type: 'chapter',
      name: chapterTitle,
      content: chapterContent
    }, checked);
  };

  const isSelected = (id: string, type: string) => {
    return selectedContexts.some(ctx => ctx.id === id && ctx.type === type);
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'novel': return <BookOpen className="h-4 w-4" />;
      case 'outline': return <FileText className="h-4 w-4" />;
      case 'detailed': return <Tag className="h-4 w-4" />;
      case 'chapter': return <Layers className="h-4 w-4" />;
      case 'knowledge': return <Database className="h-4 w-4" />;
      case 'outline-rules': return <Settings className="h-4 w-4" />;
      case 'detailed-rules': return <Cog className="h-4 w-4" />;
      case 'chapter-rules': return <Settings className="h-4 w-4" />;
      case 'material': return <Package className="h-4 w-4" />;
      case 'summary': return <BookmarkMinus className="h-4 w-4" />;
      case 'imitation': return <Copy className="h-4 w-4" />;
      default: return <FileText className="h-4 w-4" />;
    }
  };

  // 判断是否推荐的标签页
  const isRecommendedTab = (type: ContextType) => {
    return recommendedContexts.some(rec => rec.type === type);
  };

  // 获取推荐的侧边
  const getRecommendedSide = (type: ContextType) => {
    return recommendedContexts.find(rec => rec.type === type)?.side;
  };

  // 获取推荐提示
  const getRecommendedHint = (type: ContextType) => {
    return recommendedContexts.find(rec => rec.type === type)?.hint;
  };

  const getTabLabel = (type: ContextType) => {
    const isRecommended = isRecommendedTab(type);
    
    const labelMap: Record<string, string> = {
      'outline-rules': '大纲规则',
      'detailed-rules': '细纲规则',
      'chapter-rules': '章纲规则',
      'novel': '小说',
      'outline': '大纲',
      'detailed': '细纲',
      'chapter': '章纲',
      'material': '素材',
      'summary': '摘要',
      'imitation': '仿写'
    };

    const label = labelMap[type] || type;
    
    return isRecommended ? (
      <span className="flex items-center gap-1">
        {label} <span className="text-primary">⭐</span>
      </span>
    ) : label;
  };

  const renderRuleFiles = (ruleFiles: SimpleRuleFile[], type: string) => (
    <ScrollArea className="h-[300px]">
      {ruleFiles.map(file => (
        <Card key={file.id} className="mb-2">
          <CardContent className="p-3">
            <div className="flex items-center space-x-2">
              <Checkbox
                id={`${type}-${file.id}`}
                checked={isSelected(file.id, type)}
                onCheckedChange={(checked) => handleItemToggle({
                  id: file.id,
                  type: type,
                  name: file.name,
                  content: file.rules.map(r => `${r.name}: ${r.content}`).join('\n\n')
                }, checked as boolean)}
              />
              <div className="flex items-center space-x-2 flex-1">
                {getIcon(type)}
                <div>
                  <div className="font-medium text-sm">{file.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {file.rules.length} 规则
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
      {ruleFiles.length === 0 && (
        <div className="text-center text-muted-foreground py-4">
          暂无规则文件
        </div>
      )}
    </ScrollArea>
  );

  const renderFileList = (files: OutlineFile[], type: string, emptyText: string) => (
    <ScrollArea className="h-[300px]">
      {files.map(file => (
        <Card key={file.id} className="mb-2">
          <CardContent className="p-3">
            <div className="flex items-center space-x-2">
              <Checkbox
                id={`${type}-${file.id}`}
                checked={isSelected(file.id, type)}
                onCheckedChange={(checked) => handleItemToggle({
                  id: file.id,
                  type: type,
                  name: file.name,
                  content: file.content || file.outlineContent || ''
                }, checked as boolean)}
              />
              <div className="flex items-center space-x-2 flex-1">
                {getIcon(type)}
                <div>
                  <div className="font-medium text-sm">{file.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {file.rules?.length || 0} 规则
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
      {files.length === 0 && (
        <div className="text-center text-muted-foreground py-4">
          {emptyText}
        </div>
      )}
    </ScrollArea>
  );

  return (
    <div className="space-y-4">

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="flex w-full justify-start">
          {sortedAvailableTypes.map(type => (
            <TabsTrigger 
              key={type} 
              value={type} 
              className={cn(
                "flex-1 whitespace-nowrap",
                isRecommendedTab(type) && "bg-primary/10 border-primary/30 border-2"
              )}
            >
              {getTabLabel(type)}
            </TabsTrigger>
          ))}
        </TabsList>


        {/* 小说 */}
        {availableTypes.includes('novel') && (
          <TabsContent value="novel" className="space-y-2">
            <ScrollArea className="h-[400px]">
              {novels.map(novel => (
                <Collapsible key={novel.id} open={expandedNovels.has(novel.id)}>
                  <Card className="mb-2">
                    <CardContent className="p-3">
                      <div className="flex items-center space-x-2">
                        <CollapsibleTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0"
                            onClick={() => toggleNovelExpand(novel.id)}
                          >
                            {expandedNovels.has(novel.id) ? (
                              <ChevronDown className="h-4 w-4" />
                            ) : (
                              <ChevronRight className="h-4 w-4" />
                            )}
                          </Button>
                        </CollapsibleTrigger>
                        <div className="flex items-center space-x-2 flex-1">
                          {getIcon('novel')}
                          <div>
                            <div className="font-medium text-sm">{novel.title}</div>
                            <div className="text-xs text-muted-foreground">
                              {novel.chapters.length} 章节
                            </div>
                          </div>
                        </div>
                      </div>
                      <CollapsibleContent className="mt-2 ml-8 space-y-1">
                        {novel.chapters.map((chapter) => (
                          <div key={chapter.id} className="flex items-center space-x-2 p-2 hover:bg-accent/50 rounded">
                            <Checkbox
                              id={`chapter-${chapter.id}`}
                              checked={selectedChapters.has(chapter.id)}
                              onCheckedChange={(checked) => 
                                handleChapterToggle(
                                  chapter.id, 
                                  checked as boolean,
                                  novel.id,
                                  chapter.title,
                                  chapter.content || ''
                                )
                              }
                            />
                            <label
                              htmlFor={`chapter-${chapter.id}`}
                              className="text-sm cursor-pointer flex-1"
                            >
                              {chapter.title}
                            </label>
                          </div>
                        ))}
                      </CollapsibleContent>
                    </CardContent>
                  </Card>
                </Collapsible>
              ))}
              {novels.length === 0 && (
                <div className="text-center text-muted-foreground py-4">
                  暂无小说数据
                </div>
              )}
            </ScrollArea>
          </TabsContent>
        )}

        {/* 大纲 */}
        {availableTypes.includes('outline') && (
          <TabsContent value="outline" className="space-y-2">
            {/* 大纲生成配置 */}
            <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
              <CardContent className="p-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Settings className="h-4 w-4 text-primary" />
                    <Label className="text-sm font-semibold">生成配置</Label>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs text-muted-foreground">生成字数</Label>
                      <span className="text-sm font-medium text-primary">{outlineWordCount} 字</span>
                    </div>
                    <Slider
                      value={[outlineWordCount]}
                      onValueChange={(value) => setOutlineWordCount(value[0])}
                      min={3000}
                      max={5000}
                      step={100}
                      className="w-full"
                    />
                    <p className="text-xs text-muted-foreground">生成字数范围：3000-5000字</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Tabs defaultValue="left" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-2 mt-4">
                <TabsTrigger value="left">左侧文件（规则）</TabsTrigger>
                <TabsTrigger value="right">右侧文件（生成）</TabsTrigger>
              </TabsList>
              <TabsContent value="left" className="mt-4">
                <ScrollArea className="h-[550px] border rounded-md p-3">
                  {outlineRules.map(file => (
                    <Card key={file.id} className="mb-2">
                      <CardContent className="p-3">
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id={`outline-rule-${file.id}`}
                            checked={isSelected(file.id, 'outline-rules')}
                            onCheckedChange={(checked) => handleItemToggle({
                              id: file.id,
                              type: 'outline-rules',
                              name: file.name,
                              content: file.rules.map(r => `${r.name}: ${r.content}`).join('\n\n')
                            }, checked as boolean)}
                          />
                          <div className="flex items-center space-x-2 flex-1">
                            {getIcon('outline-rules')}
                            <div>
                              <div className="font-medium text-sm">{file.name}</div>
                              <div className="text-xs text-muted-foreground">
                                {file.rules.length} 规则
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                  {outlineRules.length === 0 && (
                    <div className="text-center text-muted-foreground py-4">
                      暂无大纲规则文件
                    </div>
                  )}
                </ScrollArea>
              </TabsContent>
              <TabsContent value="right" className="mt-4">
                <ScrollArea className="h-[550px] border rounded-md p-3">
                  {outlineFiles.map(file => (
                    <Card key={file.id} className="mb-2">
                      <CardContent className="p-3">
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id={`outline-${file.id}`}
                            checked={isSelected(file.id, 'outline')}
                            onCheckedChange={(checked) => handleItemToggle({
                              id: file.id,
                              type: 'outline',
                              name: file.name,
                              content: file.content || file.outlineContent || ''
                            }, checked as boolean)}
                          />
                          <div className="flex items-center space-x-2 flex-1">
                            {getIcon('outline')}
                            <div>
                              <div className="font-medium text-sm">{file.name}</div>
                              <div className="text-xs text-muted-foreground">
                                大纲内容
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                  {outlineFiles.length === 0 && (
                    <div className="text-center text-muted-foreground py-4">
                      暂无大纲生成文件
                    </div>
                  )}
                </ScrollArea>
              </TabsContent>
            </Tabs>
          </TabsContent>
        )}

        {/* 细纲 */}
        {availableTypes.includes('detailed') && (
          <TabsContent value="detailed" className="space-y-2">
            <Tabs defaultValue="left" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-2 mt-4">
                <TabsTrigger value="left">左侧文件（规则）</TabsTrigger>
                <TabsTrigger value="right">右侧文件（生成）</TabsTrigger>
              </TabsList>
              <TabsContent value="left" className="mt-4">
                <ScrollArea className="h-[550px] border rounded-md p-3">
                  {detailedRules.map(file => (
                    <Card key={file.id} className="mb-2">
                      <CardContent className="p-3">
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id={`detailed-rule-${file.id}`}
                            checked={isSelected(file.id, 'detailed-rules')}
                            onCheckedChange={(checked) => handleItemToggle({
                              id: file.id,
                              type: 'detailed-rules',
                              name: file.name,
                              content: file.rules.map(r => `${r.name}: ${r.content}`).join('\n\n')
                            }, checked as boolean)}
                          />
                          <div className="flex items-center space-x-2 flex-1">
                            {getIcon('detailed-rules')}
                            <div>
                              <div className="font-medium text-sm">{file.name}</div>
                              <div className="text-xs text-muted-foreground">
                                {file.rules.length} 规则
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                  {detailedRules.length === 0 && (
                    <div className="text-center text-muted-foreground py-4">
                      暂无细纲规则文件
                    </div>
                  )}
                </ScrollArea>
              </TabsContent>
              <TabsContent value="right" className="mt-4">
                <ScrollArea className="h-[550px] border rounded-md p-3">
                  {detailedOutlineFiles.map(file => (
                    <Card key={file.id} className="mb-2">
                      <CardContent className="p-3">
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id={`detailed-${file.id}`}
                            checked={isSelected(file.id, 'detailed')}
                            onCheckedChange={(checked) => handleItemToggle({
                              id: file.id,
                              type: 'detailed',
                              name: file.name,
                              content: file.content || ''
                            }, checked as boolean)}
                          />
                          <div className="flex items-center space-x-2 flex-1">
                            {getIcon('detailed')}
                            <div>
                              <div className="font-medium text-sm">{file.name}</div>
                              <div className="text-xs text-muted-foreground">
                                细纲内容
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                  {detailedOutlineFiles.length === 0 && (
                    <div className="text-center text-muted-foreground py-4">
                      暂无细纲生成文件
                    </div>
                  )}
                </ScrollArea>
              </TabsContent>
            </Tabs>
          </TabsContent>
        )}

        {/* 章纲 */}
        {availableTypes.includes('chapter') && (
          <TabsContent value="chapter" className="space-y-2">
            {/* 章纲生成配置 */}
            <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
              <CardContent className="p-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Settings className="h-4 w-4 text-primary" />
                    <Label className="text-sm font-semibold">生成配置</Label>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground">章节数量</Label>
                    <Input
                      type="number"
                      value={chapterCount}
                      onChange={(e) => {
                        const value = parseInt(e.target.value) || 100;
                        setChapterCount(Math.max(1, Math.min(1000, value)));
                      }}
                      min={1}
                      max={1000}
                      className="w-full"
                    />
                    <p className="text-xs text-muted-foreground">
                      章节数范围：1-1000章，每章100-300字，每批10章
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Tabs defaultValue="left" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-2 mt-4">
                <TabsTrigger value="left">左侧文件（规则）</TabsTrigger>
                <TabsTrigger value="right">右侧文件（生成）</TabsTrigger>
              </TabsList>
              <TabsContent value="left" className="mt-4">
                <ScrollArea className="h-[550px] border rounded-md p-3">
                  {chapterRules.map(file => (
                    <Card key={file.id} className="mb-2">
                      <CardContent className="p-3">
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id={`chapter-rule-${file.id}`}
                            checked={isSelected(file.id, 'chapter-rules')}
                            onCheckedChange={(checked) => handleItemToggle({
                              id: file.id,
                              type: 'chapter-rules',
                              name: file.name,
                              content: file.rules.map(r => `${r.name}: ${r.content}`).join('\n\n')
                            }, checked as boolean)}
                          />
                          <div className="flex items-center space-x-2 flex-1">
                            {getIcon('chapter-rules')}
                            <div>
                              <div className="font-medium text-sm">{file.name}</div>
                              <div className="text-xs text-muted-foreground">
                                {file.rules.length} 规则
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                  {chapterRules.length === 0 && (
                    <div className="text-center text-muted-foreground py-4">
                      暂无章纲规则文件
                    </div>
                  )}
                </ScrollArea>
              </TabsContent>
              <TabsContent value="right" className="mt-4">
                <ScrollArea className="h-[550px] border rounded-md p-3">
                  {chapterFiles.map(file => (
                    <Card key={file.id} className="mb-2">
                      <CardContent className="p-3">
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id={`chapter-${file.id}`}
                            checked={isSelected(file.id, 'chapter')}
                            onCheckedChange={(checked) => handleItemToggle({
                              id: file.id,
                              type: 'chapter',
                              name: file.name,
                              content: file.textContent || ''
                            }, checked as boolean)}
                          />
                          <div className="flex items-center space-x-2 flex-1">
                            {getIcon('chapter')}
                            <div>
                              <div className="font-medium text-sm">{file.name}</div>
                              <div className="text-xs text-muted-foreground">
                                {file.totalChapters} 章节
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                  {chapterFiles.length === 0 && (
                    <div className="text-center text-muted-foreground py-4">
                      暂无章纲生成文件
                    </div>
                  )}
                </ScrollArea>
              </TabsContent>
            </Tabs>
          </TabsContent>
        )}

        {/* 素材 */}
        {availableTypes.includes('material') && (
          <TabsContent value="material" className="space-y-2">
            {/* 素材生成配置 */}
            <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
              <CardContent className="p-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Settings className="h-4 w-4 text-primary" />
                    <Label className="text-sm font-semibold">生成配置</Label>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs text-muted-foreground">生成字数</Label>
                      <span className="text-sm font-medium text-primary">{materialWordCount} 字</span>
                    </div>
                    <Slider
                      value={[materialWordCount]}
                      onValueChange={(value) => setMaterialWordCount(value[0])}
                      min={1000}
                      max={5000}
                      step={100}
                      className="w-full"
                    />
                    <p className="text-xs text-muted-foreground">生成字数范围：1000-5000字</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {getRecommendedSide('material') && getRecommendedHint('material') && (
              <div className="rounded-lg border border-primary/20 bg-primary/5 p-3 mb-3">
                <p className="text-sm text-primary flex items-center gap-2">
                  <span>⭐</span>
                  {getRecommendedHint('material')}
                </p>
              </div>
            )}
            <Tabs defaultValue="left" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-2">
                <TabsTrigger value="left" className={cn(getRecommendedSide('material') === 'left' && "relative after:absolute after:top-1 after:right-1 after:content-['⭐'] after:text-xs after:text-primary")}>
                  左侧文件（原文件）
                  {getRecommendedSide('material') === 'left' && <Badge variant="default" className="ml-2">推荐</Badge>}
                </TabsTrigger>
                <TabsTrigger value="right" className={cn(getRecommendedSide('material') === 'right' && "relative after:absolute after:top-1 after:right-1 after:content-['⭐'] after:text-xs after:text-primary")}>
                  右侧文件（生成）
                  {getRecommendedSide('material') === 'right' && <Badge variant="default" className="ml-2">推荐</Badge>}
                </TabsTrigger>
              </TabsList>
              <TabsContent value="left" className={cn(getRecommendedSide('material') === 'left' && "ring-2 ring-primary/30 rounded-lg p-2 mt-4")}>
                <ScrollArea className="h-[550px]">
                  {materialOriginalFiles.map(file => (
                    <Card key={file.id} className="mb-2">
                      <CardContent className="p-3">
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id={`material-original-${file.id}`}
                            checked={isSelected(file.id, 'material-original')}
                            onCheckedChange={(checked) => handleItemToggle({
                              id: file.id,
                              type: 'material-original',
                              name: file.name,
                              content: `章节: ${file.chapterName}\n内容: ${file.content}`
                            }, checked as boolean)}
                          />
                          <div className="flex items-center space-x-2 flex-1">
                            {getIcon('material')}
                            <div>
                              <div className="font-medium text-sm">{file.name}</div>
                              <div className="text-xs text-muted-foreground">
                                章节: {file.chapterName}
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                  {materialOriginalFiles.length === 0 && (
                    <div className="text-center text-muted-foreground py-4">
                      暂无原素材文件
                    </div>
                  )}
                </ScrollArea>
              </TabsContent>
              <TabsContent value="right" className={cn(getRecommendedSide('material') === 'right' && "ring-2 ring-primary/30 rounded-lg p-2 mt-4")}>
                <ScrollArea className="h-[550px]">
                  {materialFiles.map(file => (
                    <Card key={file.id} className="mb-2">
                      <CardContent className="p-3">
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id={`material-${file.id}`}
                            checked={isSelected(file.id, 'material')}
                            onCheckedChange={(checked) => handleItemToggle({
                              id: file.id,
                              type: 'material',
                              name: file.name,
                              content: file.content
                            }, checked as boolean)}
                          />
                          <div className="flex items-center space-x-2 flex-1">
                            {getIcon('material')}
                            <div>
                              <div className="font-medium text-sm">{file.name}</div>
                              <div className="text-xs text-muted-foreground">
                                素材内容
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                  {materialFiles.length === 0 && (
                    <div className="text-center text-muted-foreground py-4">
                      暂无素材文件
                    </div>
                  )}
                </ScrollArea>
              </TabsContent>
            </Tabs>
          </TabsContent>
        )}

        {/* 摘要 */}
        {availableTypes.includes('summary') && (
          <TabsContent value="summary" className="space-y-2">
            {/* 摘要生成说明 */}
            <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200 dark:from-blue-950/30 dark:to-blue-900/30 dark:border-blue-800/50">
              <CardContent className="p-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Info className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    <Label className="text-sm font-semibold text-blue-700 dark:text-blue-300">批量生成说明</Label>
                  </div>
                  <div className="space-y-1 text-xs text-blue-700 dark:text-blue-300">
                    <p>• 每章摘要：100-300字</p>
                    <p>• 批量生成：每批10章</p>
                    <p>• 总批次：根据选择的章节数自动计算（总章节数 ÷ 10）</p>
                    <p>• 最多支持：1000章</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {getRecommendedSide('summary') && getRecommendedHint('summary') && (
              <div className="rounded-lg border border-primary/20 bg-primary/5 p-3 mb-3">
                <p className="text-sm text-primary flex items-center gap-2">
                  <span>⭐</span>
                  {getRecommendedHint('summary')}
                </p>
              </div>
            )}
            <Tabs defaultValue="left" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-2">
                <TabsTrigger value="left" className={cn(getRecommendedSide('summary') === 'left' && "relative after:absolute after:top-1 after:right-1 after:content-['⭐'] after:text-xs after:text-primary")}>
                  左侧文件（原文件）
                  {getRecommendedSide('summary') === 'left' && <Badge variant="default" className="ml-2">推荐</Badge>}
                </TabsTrigger>
                <TabsTrigger value="right" className={cn(getRecommendedSide('summary') === 'right' && "relative after:absolute after:top-1 after:right-1 after:content-['⭐'] after:text-xs after:text-primary")}>
                  右侧文件（生成）
                  {getRecommendedSide('summary') === 'right' && <Badge variant="default" className="ml-2">推荐</Badge>}
                </TabsTrigger>
              </TabsList>
              <TabsContent value="left" className={cn(getRecommendedSide('summary') === 'left' && "ring-2 ring-primary/30 rounded-lg p-2 mt-4")}>
                <ScrollArea className="h-[550px]">
                  {summaryOriginalNovels.map(novel => (
                    <Collapsible key={novel.id} open={expandedNovels.has(`summary-${novel.id}`)}>
                      <Card className="mb-2">
                        <CardContent className="p-3">
                          <div className="flex items-center space-x-2">
                            <CollapsibleTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-6 w-6 p-0"
                                onClick={() => toggleNovelExpand(`summary-${novel.id}`)}
                              >
                                {expandedNovels.has(`summary-${novel.id}`) ? (
                                  <ChevronDown className="h-4 w-4" />
                                ) : (
                                  <ChevronRight className="h-4 w-4" />
                                )}
                              </Button>
                            </CollapsibleTrigger>
                            <div className="flex items-center space-x-2 flex-1">
                              {getIcon('novel')}
                              <div>
                                <div className="font-medium text-sm">{novel.title}</div>
                                <div className="text-xs text-muted-foreground">
                                  {novel.chapters.length} 章节
                                </div>
                              </div>
                            </div>
                          </div>
                          <CollapsibleContent className="mt-2 ml-8 space-y-1">
                            {novel.chapters.map((chapter) => (
                              <div key={chapter.id} className="flex items-center space-x-2 p-2 hover:bg-accent/50 rounded">
                                <Checkbox
                                  id={`summary-original-chapter-${chapter.id}`}
                                  checked={isSelected(chapter.id, 'summary-original')}
                                  onCheckedChange={(checked) => 
                                    handleItemToggle({
                                      id: chapter.id,
                                      type: 'summary-original',
                                      name: `${novel.title} - ${chapter.title}`,
                                      content: chapter.content || ''
                                    }, checked as boolean)
                                  }
                                />
                                <label
                                  htmlFor={`summary-original-chapter-${chapter.id}`}
                                  className="text-sm cursor-pointer flex-1"
                                >
                                  {chapter.title}
                                </label>
                              </div>
                            ))}
                          </CollapsibleContent>
                        </CardContent>
                      </Card>
                    </Collapsible>
                  ))}
                  {summaryOriginalNovels.length === 0 && (
                    <div className="text-center text-muted-foreground py-4">
                      暂无原文件小说
                    </div>
                  )}
                </ScrollArea>
              </TabsContent>
              <TabsContent value="right" className={cn(getRecommendedSide('summary') === 'right' && "ring-2 ring-primary/30 rounded-lg p-2 mt-4")}>
                <ScrollArea className="h-[550px]">
                  {summaryFiles.map(file => (
                    <Card key={file.id} className="mb-2">
                      <CardContent className="p-3">
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id={`summary-${file.id}`}
                            checked={isSelected(file.id, 'summary')}
                            onCheckedChange={(checked) => handleItemToggle({
                              id: file.id,
                              type: 'summary',
                              name: file.name,
                              content: file.content
                            }, checked as boolean)}
                          />
                          <div className="flex items-center space-x-2 flex-1">
                            {getIcon('summary')}
                            <div>
                              <div className="font-medium text-sm">{file.name}</div>
                              <div className="text-xs text-muted-foreground">
                                摘要内容
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                  {summaryFiles.length === 0 && (
                    <div className="text-center text-muted-foreground py-4">
                      暂无摘要文件
                    </div>
                  )}
                </ScrollArea>
              </TabsContent>
            </Tabs>
          </TabsContent>
        )}

        {/* 仿写 */}
        {availableTypes.includes('imitation') && (
          <TabsContent value="imitation" className="space-y-2">
            {/* 仿写生成配置 */}
            <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
              <CardContent className="p-4">
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Settings className="h-4 w-4 text-primary" />
                    <Label className="text-sm font-semibold">生成配置</Label>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* 每章字数配置 */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label className="text-xs text-muted-foreground">每章字数</Label>
                        <span className="text-sm font-medium text-primary">{imitationWordsPerChapter} 字</span>
                      </div>
                      <Slider
                        value={[imitationWordsPerChapter]}
                        onValueChange={(value) => setImitationWordsPerChapter(value[0])}
                        min={1000}
                        max={4000}
                        step={100}
                        className="w-full"
                      />
                      <p className="text-xs text-muted-foreground">范围：1000-4000字/章</p>
                    </div>

                    {/* 生成章数配置 */}
                    <div className="space-y-2">
                      <Label className="text-xs text-muted-foreground">生成章数</Label>
                      <Input
                        type="number"
                        value={imitationTotalChapters}
                        onChange={(e) => {
                          const value = parseInt(e.target.value) || 10;
                          setImitationTotalChapters(Math.max(1, Math.min(100, value)));
                        }}
                        min={1}
                        max={100}
                        className="w-full"
                      />
                      <p className="text-xs text-muted-foreground">范围：1-100章</p>
                    </div>
                  </div>

                  <div className="text-xs text-primary bg-primary/10 rounded p-2">
                    共生成 {imitationTotalChapters} 章，每章约 {imitationWordsPerChapter} 字
                  </div>
                </div>
              </CardContent>
            </Card>

            {getRecommendedSide('imitation') && getRecommendedHint('imitation') && (
              <div className="rounded-lg border border-primary/20 bg-primary/5 p-3 mb-3">
                <p className="text-sm text-primary flex items-center gap-2">
                  <span>⭐</span>
                  {getRecommendedHint('imitation')}
                </p>
              </div>
            )}
            <Tabs defaultValue="left" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-2">
                <TabsTrigger value="left" className={cn(getRecommendedSide('imitation') === 'left' && "relative after:absolute after:top-1 after:right-1 after:content-['⭐'] after:text-xs after:text-primary")}>
                  左侧文件（原文件）
                  {getRecommendedSide('imitation') === 'left' && <Badge variant="default" className="ml-2">推荐</Badge>}
                </TabsTrigger>
                <TabsTrigger value="right" className={cn(getRecommendedSide('imitation') === 'right' && "relative after:absolute after:top-1 after:right-1 after:content-['⭐'] after:text-xs after:text-primary")}>
                  右侧文件（生成）
                  {getRecommendedSide('imitation') === 'right' && <Badge variant="default" className="ml-2">推荐</Badge>}
                </TabsTrigger>
              </TabsList>
              <TabsContent value="left" className={cn(getRecommendedSide('imitation') === 'left' && "ring-2 ring-primary/30 rounded-lg p-2 mt-4")}>
                <ScrollArea className="h-[550px]">
                  {(() => {
                    // 按小说名称分组原文件
                    const groupedFiles = imitationOriginalFiles.reduce((acc, file) => {
                      if (!acc[file.novelName]) {
                        acc[file.novelName] = [];
                      }
                      acc[file.novelName].push(file);
                      return acc;
                    }, {} as Record<string, ImitationOriginalFile[]>);

                    return Object.keys(groupedFiles).length > 0 ? (
                      Object.entries(groupedFiles).map(([novelName, files]) => (
                        <Collapsible key={novelName} open={expandedNovels.has(`imitation-${novelName}`)}>
                          <Card className="mb-2">
                            <CardContent className="p-3">
                              <div className="flex items-center space-x-2">
                                <CollapsibleTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-6 w-6 p-0"
                                    onClick={() => toggleNovelExpand(`imitation-${novelName}`)}
                                  >
                                    {expandedNovels.has(`imitation-${novelName}`) ? (
                                      <ChevronDown className="h-4 w-4" />
                                    ) : (
                                      <ChevronRight className="h-4 w-4" />
                                    )}
                                  </Button>
                                </CollapsibleTrigger>
                                <div className="flex items-center space-x-2 flex-1">
                                  {getIcon('novel')}
                                  <div>
                                    <div className="font-medium text-sm">{novelName}</div>
                                    <div className="text-xs text-muted-foreground">
                                      {files.length} 个章节
                                    </div>
                                  </div>
                                </div>
                              </div>
                              <CollapsibleContent className="mt-2 ml-8 space-y-1">
                                {files.map((file) => (
                                  <div key={file.id} className="flex items-center space-x-2 p-2 hover:bg-accent/50 rounded">
                                    <Checkbox
                                      id={`imitation-original-${file.id}`}
                                      checked={isSelected(file.id, 'imitation-original')}
                                      onCheckedChange={(checked) => 
                                        handleItemToggle({
                                          id: file.id,
                                          type: 'imitation-original',
                                          name: `${file.novelName} - ${file.chapterName}`,
                                          content: file.content || ''
                                        }, checked as boolean)
                                      }
                                    />
                                    <label
                                      htmlFor={`imitation-original-${file.id}`}
                                      className="text-sm cursor-pointer flex-1"
                                    >
                                      {file.chapterName}
                                    </label>
                                  </div>
                                ))}
                              </CollapsibleContent>
                            </CardContent>
                          </Card>
                        </Collapsible>
                      ))
                    ) : (
                      <div className="text-center text-muted-foreground py-4">
                        暂无原文件
                      </div>
                    );
                  })()}
                </ScrollArea>
              </TabsContent>
              <TabsContent value="right" className={cn(getRecommendedSide('imitation') === 'right' && "ring-2 ring-primary/30 rounded-lg p-2 mt-4")}>
                <ScrollArea className="h-[550px]">
                  {imitationFiles.map(file => (
                    <Card key={file.id} className="mb-2">
                      <CardContent className="p-3">
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id={`imitation-${file.id}`}
                            checked={isSelected(file.id, 'imitation')}
                            onCheckedChange={(checked) => handleItemToggle({
                              id: file.id,
                              type: 'imitation',
                              name: file.name,
                              content: file.content
                            }, checked as boolean)}
                          />
                          <div className="flex items-center space-x-2 flex-1">
                            {getIcon('imitation')}
                            <div>
                              <div className="font-medium text-sm">{file.name}</div>
                              <div className="text-xs text-muted-foreground">
                                仿写内容
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                  {imitationFiles.length === 0 && (
                    <div className="text-center text-muted-foreground py-4">
                      暂无仿写文件
                    </div>
                  )}
                </ScrollArea>
              </TabsContent>
            </Tabs>
          </TabsContent>
        )}
      </Tabs>

      {selectedContexts.length > 0 && (
        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground">已选择的上下文内容:</Label>
          <ScrollArea className="h-[80px] border rounded-md p-2">
            <div className="flex flex-wrap gap-1">
              {selectedContexts.map((ctx, index) => (
                <Badge key={`${ctx.type}-${ctx.id}-${index}`} variant="secondary" className="text-xs">
                  {getIcon(ctx.type)}
                  <span className="ml-1">{ctx.name}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-4 w-4 p-0 ml-1"
                    onClick={() => handleItemToggle(ctx, false)}
                  >
                    ×
                  </Button>
                </Badge>
              ))}
            </div>
          </ScrollArea>
        </div>
      )}
    </div>
  );
};

export default UniversalContextSelector;