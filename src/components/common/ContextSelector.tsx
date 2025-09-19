import React, { useState, useEffect } from 'react';
import { getChapterCount } from '@/utils/novelCompatibilityHelpers';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { FileText, Database, Tag, BookOpen, Layers } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Novel } from '@/types/novel';
import { OutlineFile } from '@/types/outline';
import { TagDimensionsFile } from '@/types/tagDimensionsFile';
import { ChapterOutlineFile } from '@/types/outline';
import { OutlineFileService } from '@/services/OutlineFileService';
import { TagDimensionsFileService } from '@/services/TagDimensionsFileService';
import { ChapterOutlineService } from '@/services/ChapterOutlineService';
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

interface ContextSelectorProps {
  onContextChange: (contexts: ContextItem[]) => void;
  selectedContexts: ContextItem[];
}

const ContextSelector: React.FC<ContextSelectorProps> = ({
  onContextChange,
  selectedContexts
}) => {
  const { user } = useAuth();
  const [novels, setNovels] = useState<Novel[]>([]);
  const [outlineFiles, setOutlineFiles] = useState<OutlineFile[]>([]);
  const [tagFiles, setTagFiles] = useState<TagDimensionsFile[]>([]);
  const [chapterFiles, setChapterFiles] = useState<ChapterOutlineFile[]>([]);
  const [knowledgeEntries, setKnowledgeEntries] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState('novels');

  const { knowledgeBaseContent, loadKnowledgeBase } = useKnowledgeBase(user, async () => {});

  // 加载数据
  useEffect(() => {
    // 加载小说
    try {
      const storedNovels = localStorage.getItem('novels');
      if (storedNovels) {
        setNovels(JSON.parse(storedNovels));
      }
    } catch (error) {
      console.error('加载小说失败:', error);
    }

    // 加载大纲文件
    try {
      const files = OutlineFileService.getAllFiles();
      setOutlineFiles(files);
    } catch (error) {
      console.error('加载大纲文件失败:', error);
    }

    // 加载标签文件
    try {
      const files = TagDimensionsFileService.getAllFiles();
      setTagFiles(files);
    } catch (error) {
      console.error('加载标签文件失败:', error);
    }

    // 加载章纲文件
    try {
      const files = ChapterOutlineService.getAllFiles();
      setChapterFiles(files);
    } catch (error) {
      console.error('加载章纲文件失败:', error);
    }

    // 加载知识库 (只在用户存在时加载)
    if (user) {
      loadKnowledgeBase().catch(console.error);
    }
  }, [user]); // 移除 loadKnowledgeBase 依赖避免循环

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
      case 'tag': return <Tag className="h-4 w-4" />;
      case 'chapter': return <Layers className="h-4 w-4" />;
      case 'knowledge': return <Database className="h-4 w-4" />;
      default: return <FileText className="h-4 w-4" />;
    }
  };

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
        <TabsList className="grid grid-cols-5">
          <TabsTrigger value="novels">小说</TabsTrigger>
          <TabsTrigger value="outlines">大纲</TabsTrigger>
          <TabsTrigger value="tags">标签</TabsTrigger>
          <TabsTrigger value="chapters">章纲</TabsTrigger>
          <TabsTrigger value="knowledge">知识库</TabsTrigger>
        </TabsList>

        <TabsContent value="novels" className="space-y-2">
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

        <TabsContent value="outlines" className="space-y-2">
          <ScrollArea className="h-[200px]">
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
                          {file.rules?.length || 0} 规则
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
            {outlineFiles.length === 0 && (
              <div className="text-center text-muted-foreground py-4">
                暂无大纲文件
              </div>
            )}
          </ScrollArea>
        </TabsContent>

        <TabsContent value="tags" className="space-y-2">
          <ScrollArea className="h-[200px]">
            {tagFiles.map(file => (
              <Card key={file.id} className="mb-2">
                <CardContent className="p-3">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id={`tag-${file.id}`}
                      checked={isSelected(file.id, 'tag')}
                      onCheckedChange={(checked) => handleItemToggle({
                        id: file.id,
                        type: 'tag',
                        name: file.name,
                        content: file.content
                      }, checked as boolean)}
                    />
                    <div className="flex items-center space-x-2 flex-1">
                      {getIcon('tag')}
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
                暂无标签文件
              </div>
            )}
          </ScrollArea>
        </TabsContent>

        <TabsContent value="chapters" className="space-y-2">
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

        <TabsContent value="knowledge" className="space-y-2">
          <ScrollArea className="h-[200px]">
            {knowledgeEntries.map((entry, index) => (
              <Card key={`kb-${index}`} className="mb-2">
                <CardContent className="p-3">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id={`knowledge-${index}`}
                      checked={isSelected(`kb-${index}`, 'knowledge')}
                      onCheckedChange={(checked) => handleItemToggle({
                        id: `kb-${index}`,
                        type: 'knowledge',
                        name: `${entry.axis} - ${entry.tag}`,
                        content: `轴: ${entry.axis}\n标签: ${entry.tag}\n解释: ${entry.explanation}\n例子: ${entry.examples}`
                      }, checked as boolean)}
                    />
                    <div className="flex items-center space-x-2 flex-1">
                      {getIcon('knowledge')}
                      <div>
                        <div className="font-medium text-sm">{entry.axis} - {entry.tag}</div>
                        <div className="text-xs text-muted-foreground line-clamp-1">
                          {entry.explanation}
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
            {knowledgeEntries.length === 0 && (
              <div className="text-center text-muted-foreground py-4">
                暂无知识库条目
              </div>
            )}
          </ScrollArea>
        </TabsContent>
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

export default ContextSelector;