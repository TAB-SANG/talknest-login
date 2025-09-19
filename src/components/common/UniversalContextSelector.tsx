import React, { useState, useEffect } from 'react';
import { getAllChapters, getChapterCount } from '@/utils/novelCompatibilityHelpers';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { FileText, Database, Tag, BookOpen, Layers, Cog, Settings, Package, BookmarkMinus, Copy } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Novel } from '@/types/novel';
import { OutlineFile } from '@/types/outline';
import { TagDimensionsFile } from '@/types/tagDimensionsFile';
import { ChapterOutlineFile } from '@/types/outline';
import { SimpleRuleFile } from '@/types/simpleRule';
import { OutlineFileService } from '@/services/OutlineFileService';
import { TagDimensionsFileService } from '@/services/TagDimensionsFileService';
import { ChapterOutlineService } from '@/services/ChapterOutlineService';
import { SimpleRuleService } from '@/services/SimpleRuleService';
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

interface UniversalContextSelectorProps {
  onContextChange: (contexts: ContextItem[]) => void;
  selectedContexts: ContextItem[];
  availableTypes: ContextType[];
  libraryType: 'outline' | 'detailed' | 'chapter' | 'material' | 'summary' | 'imitation';
}

const UniversalContextSelector: React.FC<UniversalContextSelectorProps> = ({
  onContextChange,
  selectedContexts,
  availableTypes,
  libraryType
}) => {
  const { user } = useAuth();
  const [novels, setNovels] = useState<Novel[]>([]);
  const [outlineFiles, setOutlineFiles] = useState<OutlineFile[]>([]);
  const [tagFiles, setTagFiles] = useState<TagDimensionsFile[]>([]);
  const [chapterFiles, setChapterFiles] = useState<ChapterOutlineFile[]>([]);
  const [knowledgeEntries, setKnowledgeEntries] = useState<any[]>([]);
  const [outlineRules, setOutlineRules] = useState<SimpleRuleFile[]>([]);
  const [detailedRules, setDetailedRules] = useState<SimpleRuleFile[]>([]);
  const [chapterRules, setChapterRules] = useState<SimpleRuleFile[]>([]);
  const [materialFiles, setMaterialFiles] = useState<OutlineFile[]>([]);
  const [summaryFiles, setSummaryFiles] = useState<OutlineFile[]>([]);
  const [imitationFiles, setImitationFiles] = useState<OutlineFile[]>([]);
  const [activeTab, setActiveTab] = useState('');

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

    // 加载大纲文件
    if (availableTypes.includes('outline')) {
      try {
        const files = OutlineFileService.getAllFiles();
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

    // 加载素材文件（使用大纲文件格式）
    if (availableTypes.includes('material')) {
      try {
        const files = OutlineFileService.getAllFiles().filter(f => f.name.includes('素材'));
        setMaterialFiles(files);
      } catch (error) {
        console.error('加载素材文件失败:', error);
      }
    }

    // 加载摘要文件
    if (availableTypes.includes('summary')) {
      try {
        const files = OutlineFileService.getAllFiles().filter(f => f.name.includes('摘要'));
        setSummaryFiles(files);
      } catch (error) {
        console.error('加载摘要文件失败:', error);
      }
    }

    // 加载仿写文件
    if (availableTypes.includes('imitation')) {
      try {
        const files = OutlineFileService.getAllFiles().filter(f => f.name.includes('仿写'));
        setImitationFiles(files);
      } catch (error) {
        console.error('加载仿写文件失败:', error);
      }
    }

    // 加载知识库 (只在用户存在且availableTypes包含相关类型时加载)
    if (user && (availableTypes.includes('outline') || availableTypes.includes('detailed') || availableTypes.includes('chapter') || availableTypes.includes('material') || availableTypes.includes('summary') || availableTypes.includes('imitation'))) {
      loadKnowledgeBase().catch(console.error);
    }
  }, [availableTypes, user]); // 移除 loadKnowledgeBase 依赖避免循环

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

  const getTabLabel = (type: ContextType) => {
    switch (type) {
      case 'outline-rules': return '大纲规则';
      case 'detailed-rules': return '细纲规则';
      case 'chapter-rules': return '章纲规则';
      case 'novel': return '小说';
      case 'outline': return '大纲';
      case 'detailed': return '细纲';
      case 'chapter': return '章纲';
      case 'material': return '素材';
      case 'summary': return '摘要';
      case 'imitation': return '仿写';
      default: return type;
    }
  };

  const renderRuleFiles = (ruleFiles: SimpleRuleFile[], type: string) => (
    <ScrollArea className="h-[200px]">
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
    <ScrollArea className="h-[200px]">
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
      <div className="flex items-center justify-between">
        <Label className="text-sm font-medium">选择上下文内容</Label>
        {selectedContexts.length > 0 && (
          <Badge variant="secondary">
            已选择 {selectedContexts.length} 项
          </Badge>
        )}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="flex w-full justify-start">
          {availableTypes.map(type => (
            <TabsTrigger key={type} value={type} className="flex-1 whitespace-nowrap">
              {getTabLabel(type)}
            </TabsTrigger>
          ))}
        </TabsList>

        {/* 大纲规则 */}
        {availableTypes.includes('outline-rules') && (
          <TabsContent value="outline-rules" className="space-y-2">
            {renderRuleFiles(outlineRules, 'outline-rules')}
          </TabsContent>
        )}

        {/* 细纲规则 */}
        {availableTypes.includes('detailed-rules') && (
          <TabsContent value="detailed-rules" className="space-y-2">
            {renderRuleFiles(detailedRules, 'detailed-rules')}
          </TabsContent>
        )}

        {/* 章纲规则 */}
        {availableTypes.includes('chapter-rules') && (
          <TabsContent value="chapter-rules" className="space-y-2">
            {renderRuleFiles(chapterRules, 'chapter-rules')}
          </TabsContent>
        )}

        {/* 小说 */}
        {availableTypes.includes('novel') && (
          <TabsContent value="novel" className="space-y-2">
            <ScrollArea className="h-[200px]">
              {novels.map(novel => (
                <Card key={novel.id} className="mb-2">
                  <CardContent className="p-3">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id={`novel-${novel.id}`}
                        checked={isSelected(novel.id, 'novel')}
                        onCheckedChange={(checked) => handleItemToggle({
                          id: novel.id,
                          type: 'novel',
                          name: novel.title,
                          description: novel.summary,
                          content: `标题: ${novel.title}\n简介: ${novel.summary || '无'}\n章节数: ${getChapterCount(novel)}`
                        }, checked as boolean)}
                      />
                      <div className="flex items-center space-x-2 flex-1">
                        {getIcon('novel')}
                        <div>
                          <div className="font-medium text-sm">{novel.title}</div>
                          <div className="text-xs text-muted-foreground">
                            {getChapterCount(novel)} 章节
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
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
            {renderFileList(outlineFiles, 'outline', '暂无大纲文件')}
          </TabsContent>
        )}

        {/* 细纲 */}
        {availableTypes.includes('detailed') && (
          <TabsContent value="detailed" className="space-y-2">
            <ScrollArea className="h-[200px]">
              {tagFiles.map(file => (
                <Card key={file.id} className="mb-2">
                  <CardContent className="p-3">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id={`tag-${file.id}`}
                        checked={isSelected(file.id, 'detailed')}
                        onCheckedChange={(checked) => handleItemToggle({
                          id: file.id,
                          type: 'detailed',
                          name: file.name,
                          content: file.content
                        }, checked as boolean)}
                      />
                      <div className="flex items-center space-x-2 flex-1">
                        {getIcon('detailed')}
                        <div>
                          <div className="font-medium text-sm">{file.name}</div>
                          <div className="text-xs text-muted-foreground">
                            {file.tags?.length || 0} 标签
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {tagFiles.length === 0 && (
                <div className="text-center text-muted-foreground py-4">
                  暂无细纲文件
                </div>
              )}
            </ScrollArea>
          </TabsContent>
        )}

        {/* 章纲 */}
        {availableTypes.includes('chapter') && (
          <TabsContent value="chapter" className="space-y-2">
            <ScrollArea className="h-[200px]">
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
                  暂无章纲文件
                </div>
              )}
            </ScrollArea>
          </TabsContent>
        )}

        {/* 素材 */}
        {availableTypes.includes('material') && (
          <TabsContent value="material" className="space-y-2">
            {renderFileList(materialFiles, 'material', '暂无素材文件')}
          </TabsContent>
        )}

        {/* 摘要 */}
        {availableTypes.includes('summary') && (
          <TabsContent value="summary" className="space-y-2">
            {renderFileList(summaryFiles, 'summary', '暂无摘要文件')}
          </TabsContent>
        )}

        {/* 仿写 */}
        {availableTypes.includes('imitation') && (
          <TabsContent value="imitation" className="space-y-2">
            {renderFileList(imitationFiles, 'imitation', '暂无仿写文件')}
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