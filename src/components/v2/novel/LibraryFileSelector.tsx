import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Checkbox } from '@/components/ui/checkbox';
import { FileText, Calendar, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { SimpleRuleFile } from '@/types/simpleRule';
import { OutlineFile, ChapterOutlineFile } from '@/types/outline';
import { SimpleRuleService } from '@/services/SimpleRuleService';
import { OutlineFileService } from '@/services/OutlineFileService';
import { ChapterOutlineService } from '@/services/ChapterOutlineService';

type LibraryType = 'outline' | 'detailed' | 'chapter' | 'material' | 'summary' | 'imitation' | 'polish';

interface LibraryFile {
  id: string;
  name: string;
  content?: string;
  createdAt: string;
  type: 'rule' | 'outline' | 'chapter';
}

interface LibraryFileSelectorProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  libraryType: LibraryType;
  onImport: (content: string) => void;
}

export const LibraryFileSelector: React.FC<LibraryFileSelectorProps> = ({
  open,
  onOpenChange,
  libraryType,
  onImport
}) => {
  const navigate = useNavigate();
  const [files, setFiles] = useState<LibraryFile[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      loadFiles();
    }
  }, [open, libraryType]);

  const loadFiles = async () => {
    setLoading(true);
    try {
      let loadedFiles: LibraryFile[] = [];

      switch (libraryType) {
        case 'outline':
          const outlineRuleFiles = SimpleRuleService.getAllRuleFiles('outline');
          const outlineFiles = OutlineFileService.getSortedFiles();
          
          loadedFiles = [
            ...outlineRuleFiles.map(file => ({
              id: `rule-${file.id}`,
              name: `[规则] ${file.name}`,
              content: file.rules.map(r => `${r.name}: ${r.content}`).join('\n\n'),
              createdAt: file.createdAt,
              type: 'rule' as const
            })),
            ...outlineFiles.filter(file => file.isGeneratedOutline).map(file => ({
              id: `outline-${file.id}`,
              name: `[大纲] ${file.name}`,
              content: file.content || file.outlineContent || '',
              createdAt: file.createdAt,
              type: 'outline' as const
            }))
          ];
          break;

        case 'detailed':
          const detailedRuleFiles = SimpleRuleService.getAllRuleFiles('detailed');
          loadedFiles = detailedRuleFiles.map(file => ({
            id: `rule-${file.id}`,
            name: `[规则] ${file.name}`,
            content: file.rules.map(r => `${r.name}: ${r.content}`).join('\n\n'),
            createdAt: file.createdAt,
            type: 'rule' as const
          }));
          break;

        case 'chapter':
          const chapterRuleFiles = SimpleRuleService.getAllRuleFiles('chapter');
          const chapterOutlineFiles = ChapterOutlineService.getSortedFiles();
          
          loadedFiles = [
            ...chapterRuleFiles.map(file => ({
              id: `rule-${file.id}`,
              name: `[规则] ${file.name}`,
              content: file.rules.map(r => `${r.name}: ${r.content}`).join('\n\n'),
              createdAt: file.createdAt,
              type: 'rule' as const
            })),
            ...chapterOutlineFiles.map(file => ({
              id: `chapter-${file.id}`,
              name: `[章纲] ${file.name}`,
              content: file.textContent || file.chapters.map(c => `${c.title}: ${c.content}`).join('\n\n'),
              createdAt: file.createdAt,
              type: 'chapter' as const
            }))
          ];
          break;

        case 'material':
        case 'summary': 
        case 'imitation':
        case 'polish':
          // 这些库暂时为空，因为还没有对应的文件服务
          loadedFiles = [];
          break;
      }

      // 按创建时间倒序排列
      loadedFiles.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setFiles(loadedFiles);
    } catch (error) {
      console.error('加载文件失败:', error);
      setFiles([]);
    } finally {
      setLoading(false);
    }
  };

  const handleFileToggle = (fileId: string) => {
    setSelectedFiles(prev => 
      prev.includes(fileId) 
        ? prev.filter(id => id !== fileId)
        : [...prev, fileId]
    );
  };

  const handleImport = () => {
    const selectedContent = files
      .filter(file => selectedFiles.includes(file.id))
      .map(file => `=== ${file.name} ===\n${file.content}`)
      .join('\n\n');
    
    if (selectedContent) {
      onImport(selectedContent);
      onOpenChange(false);
      setSelectedFiles([]);
    }
  };

  const handleGoToLibrary = () => {
    const routes = {
      outline: '/v2/outline',
      detailed: '/v2/detailed-outline',
      chapter: '/v2/chapter-outline',
      material: '/v2/material',
      summary: '/v2/summary',
      imitation: '/v2/imitation',
      polish: '/v2/polish'
    };
    
    navigate(routes[libraryType]);
    onOpenChange(false);
  };

  const getLibraryTitle = () => {
    const titles = {
      outline: '大纲库',
      detailed: '细纲库', 
      chapter: '章纲库',
      material: '素材库',
      summary: '摘要库',
      imitation: '仿写库',
      polish: '润色库'
    };
    return titles[libraryType];
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] max-h-[600px]">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>从{getLibraryTitle()}导入</span>
            <Button
              variant="outline"
              size="sm"
              onClick={handleGoToLibrary}
              className="text-xs h-6"
            >
              前往{getLibraryTitle()}
              <ChevronRight className="w-3 h-3 ml-1" />
            </Button>
          </DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          {loading ? (
            <div className="flex justify-center items-center py-8">
              <div className="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full"></div>
              <span className="ml-2 text-sm">加载中...</span>
            </div>
          ) : files.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <FileText className="w-12 h-12 mx-auto mb-2 text-muted-foreground/50" />
              <p className="text-sm">暂无文件</p>
              <Button
                variant="outline"
                size="sm"
                onClick={handleGoToLibrary}
                className="mt-2"
              >
                前往{getLibraryTitle()}创建
              </Button>
            </div>
          ) : (
            <>
              <ScrollArea className="max-h-[300px]">
                <div className="space-y-2 pr-4">
                  {files.map((file) => (
                    <div
                      key={file.id}
                      className="flex items-start space-x-3 p-3 border rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <Checkbox
                        checked={selectedFiles.includes(file.id)}
                        onCheckedChange={() => handleFileToggle(file.id)}
                        className="mt-1"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h4 className="text-sm font-medium truncate">{file.name}</h4>
                          <span className="text-xs text-muted-foreground flex items-center">
                            <Calendar className="w-3 h-3 mr-1" />
                            {new Date(file.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        {file.content && (
                          <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                            {file.content.substring(0, 100)}...
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>

              <div className="flex justify-between items-center pt-2 border-t">
                <span className="text-xs text-muted-foreground">
                  已选择 {selectedFiles.length} 个文件
                </span>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onOpenChange(false)}
                  >
                    取消
                  </Button>
                  <Button
                    size="sm"
                    onClick={handleImport}
                    disabled={selectedFiles.length === 0}
                  >
                    导入选中文件
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};