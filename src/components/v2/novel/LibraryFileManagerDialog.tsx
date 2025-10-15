import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Plus, Eye, Download, ArrowLeft, FileText, Save, X } from 'lucide-react';
import { SimpleRuleService } from '@/services/SimpleRuleService';
import { OutlineFileService } from '@/services/OutlineFileService';
import { ChapterOutlineService } from '@/services/ChapterOutlineService';
import { MaterialService } from '@/services/MaterialService';
import { SummaryService } from '@/services/SummaryService';
import { ImitationService } from '@/services/ImitationService';
import { LibraryTestDataService } from '@/services/LibraryTestDataService';
import { toast } from 'sonner';
export type LibraryType = 'outline' | 'detailed' | 'chapter' | 'material' | 'summary' | 'imitation';
interface LibraryFile {
  id: string;
  name: string;
  content: string;
  createdAt: Date;
  type: LibraryType;
}
interface LibraryFileManagerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  libraryType: LibraryType;
  onImport?: (content: string) => void;
}
export const LibraryFileManagerDialog: React.FC<LibraryFileManagerDialogProps> = ({
  open,
  onOpenChange,
  libraryType,
  onImport
}) => {
  const [files, setFiles] = useState<LibraryFile[]>([]);
  const [loading, setLoading] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'edit' | 'import'>('list');
  const [selectedFile, setSelectedFile] = useState<LibraryFile | null>(null);
  const [editContent, setEditContent] = useState('');
  const [importedFiles, setImportedFiles] = useState<string[]>([]); // 已导入文件的ID列表

  // 加载文件
  const loadFiles = async () => {
    setLoading(true);
    try {
      let loadedFiles: LibraryFile[] = [];
      switch (libraryType) {
        case 'outline':
          // 从大纲库加载大纲文件
          const outlineRules = await SimpleRuleService.getAllRules('outline');
          loadedFiles = outlineRules.map(rule => ({
            id: rule.id,
            name: rule.name,
            content: rule.content,
            createdAt: new Date(rule.createdAt),
            type: 'outline'
          }));
          break;
        case 'detailed':
          // 从细纲库加载细纲文件
          const detailedRules = await SimpleRuleService.getAllRules('detailed');
          loadedFiles = detailedRules.map(rule => ({
            id: rule.id,
            name: rule.name,
            content: rule.content,
            createdAt: new Date(rule.createdAt),
            type: 'detailed'
          }));
          break;
        case 'chapter':
          // 从章纲库加载章纲文件
          const chapterOutlines = await ChapterOutlineService.getAllFiles();
          loadedFiles = chapterOutlines.map(outline => ({
            id: outline.id,
            name: outline.name,
            content: outline.textContent || '',
            createdAt: new Date(outline.createdAt),
            type: 'chapter'
          }));
          break;
        case 'material':
          // 从素材库加载素材文件
          const materialFiles = MaterialService.getAllFiles();
          loadedFiles = materialFiles.map(file => ({
            id: file.id,
            name: file.name,
            content: file.content,
            createdAt: new Date(file.createdAt),
            type: 'material'
          }));
          break;
        case 'summary':
          // 从摘要库加载摘要文件
          const summaryFiles = SummaryService.getAllFiles();
          loadedFiles = summaryFiles.map(file => ({
            id: file.id,
            name: file.name,
            content: file.content,
            createdAt: new Date(file.createdAt),
            type: 'summary'
          }));
          break;
        case 'imitation':
          // 从仿写库加载仿写文件
          const imitationFiles = ImitationService.getAllFiles();
          loadedFiles = imitationFiles.map(file => ({
            id: file.id,
            name: file.name,
            content: file.content,
            createdAt: new Date(file.createdAt),
            type: 'imitation'
          }));
          break;
      }
      setFiles(loadedFiles);
    } catch (error) {
      console.error('加载文件失败:', error);
      toast.error('加载文件失败');
    } finally {
      setLoading(false);
    }
  };

  // 获取库标题
  const getLibraryTitle = () => {
    const titles = {
      outline: '大纲库',
      detailed: '细纲库',
      chapter: '章纲库',
      material: '素材库',
      summary: '摘要库',
      imitation: '仿写库'
    };
    return titles[libraryType];
  };

  // 处理文件选择
  const handleFileSelect = (file: LibraryFile) => {
    setSelectedFile(file);
    setEditContent(file.content);
    setViewMode('edit');
  };

  // 保存编辑
  const handleSaveEdit = async () => {
    if (!selectedFile) return;
    try {
      let success = false;
      switch (libraryType) {
        case 'material':
          success = MaterialService.updateFile(selectedFile.id, selectedFile.name, editContent);
          break;
        case 'summary':
          success = SummaryService.updateFile(selectedFile.id, selectedFile.name, editContent) !== null;
          break;
        case 'imitation':
          success = ImitationService.updateFile(selectedFile.id, editContent);
          break;
        case 'chapter':
          success = ChapterOutlineService.updateTextContent(selectedFile.id, editContent) !== null;
          break;
        default:
          // 大纲和细纲暂时不支持编辑
          success = false;
          break;
      }
      
      if (success) {
        setSelectedFile({
          ...selectedFile,
          content: editContent
        });
        toast.success('保存成功');
        loadFiles(); // 重新加载文件列表
      } else {
        toast.error('保存失败');
      }
    } catch (error) {
      console.error('保存失败:', error);
      toast.error('保存失败');
    }
  };

  // 取消编辑
  const handleCancelEdit = () => {
    setEditContent(selectedFile?.content || '');
  };

  // 导入文件
  const handleImport = () => {
    if (selectedFile && onImport) {
      onImport(selectedFile.content);
      toast.success('导入成功');
      onOpenChange(false);
    }
  };

  // 返回列表
  const handleBackToList = () => {
    setViewMode('list');
    setSelectedFile(null);
  };

  // 导入新文件
  const handleImportNewFile = () => {
    setViewMode('import');
  };

  // 从导入模式选择文件
  const handleSelectFromImport = (file: LibraryFile) => {
    if (onImport) {
      onImport(file.content);
      setImportedFiles(prev => [...prev, file.id]); // 记录已导入文件
      toast.success(`已导入：${file.name}`);
      // 不关闭窗口，保持在导入模式继续选择
    } else {
      // 如果没有导入回调，则直接查看文件
      setSelectedFile(file);
      setEditContent(file.content);
      setViewMode('edit');
    }
  };
  useEffect(() => {
    if (open) {
      loadFiles();
      setViewMode('list');
      setSelectedFile(null);
      setImportedFiles([]); // 重置已导入文件列表
    }
  }, [open, libraryType]);
  return <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {viewMode !== 'list' && <Button variant="ghost" size="sm" onClick={handleBackToList} className="p-1">
                <ArrowLeft className="w-4 h-4" />
              </Button>}
            <FileText className="w-5 h-5" />
            {getLibraryTitle()}
            {viewMode !== 'list' && selectedFile && <>
                <span className="text-muted-foreground">/</span>
                <span className="text-base font-normal">{selectedFile.name}</span>
              </>}
          </DialogTitle>
        </DialogHeader>

        {/* 文件列表视图 */}
        {viewMode === 'list' && <>
            <div className="flex justify-end mb-4">
              <Button onClick={handleImportNewFile} variant="outline">
                <Plus className="w-4 h-4 mr-2" />
                选择文件导入
              </Button>
            </div>

            <ScrollArea className="flex-1">
              {loading ? <div className="text-center py-8 text-muted-foreground">加载中...</div> : files.length === 0 ? <div className="text-center py-8 text-muted-foreground">
                  暂无文件
                </div> : <div className="space-y-2">
                  {files.map(file => <div key={file.id} className="border rounded-lg p-3 hover:bg-accent cursor-pointer transition-colors" onClick={() => handleFileSelect(file)}>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-medium mb-1">{file.name}</h3>
                          <p className="text-sm text-muted-foreground line-clamp-2">
                            {file.content.substring(0, 100)}...
                          </p>
                          <div className="flex items-center gap-2 mt-2">
                            <Badge variant="secondary" className="text-xs">
                              {getLibraryTitle().replace('库', '')}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              {file.createdAt.toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                        <Button variant="ghost" size="sm" className="ml-2">
                          <Eye className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>)}
                </div>}
            </ScrollArea>
          </>}

        {/* 编辑视图 */}
        {viewMode === 'edit' && selectedFile && <>
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2">
                <Badge variant="secondary">
                  {getLibraryTitle().replace('库', '')}
                </Badge>
                <span className="text-sm text-muted-foreground">
                  {selectedFile.createdAt.toLocaleDateString()}
                </span>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={handleSaveEdit}>
                  <Save className="w-4 h-4 mr-2" />
                  保存
                </Button>
              </div>
            </div>
            
            <Textarea value={editContent} onChange={e => setEditContent(e.target.value)} className="flex-1 min-h-[400px] resize-none" placeholder="编辑内容..." />
          </>}

        {/* 导入选择视图 */}
        {viewMode === 'import' && <>
            <div className="mb-4">
              <p className="text-sm text-muted-foreground">
                请选择要导入的文件 {importedFiles.length > 0 && `(已导入 ${importedFiles.length} 个文件)`}：
              </p>
            </div>

            <ScrollArea className="flex-1">
              {loading ? <div className="text-center py-8 text-muted-foreground">加载中...</div> : files.filter(file => !importedFiles.includes(file.id)).length === 0 ? <div className="text-center py-8 text-muted-foreground">
                  暂无可导入文件
                </div> : <div className="space-y-2">
                  {files.filter(file => !importedFiles.includes(file.id)).map(file => <div key={file.id} className="border rounded-lg p-3 hover:bg-accent cursor-pointer transition-colors" onClick={() => handleSelectFromImport(file)}>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-medium mb-1">{file.name}</h3>
                          <p className="text-sm text-muted-foreground line-clamp-2">
                            {file.content.substring(0, 100)}...
                          </p>
                          <div className="flex items-center gap-2 mt-2">
                            <Badge variant="secondary" className="text-xs">
                              {getLibraryTitle().replace('库', '')}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              {file.createdAt.toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                        <Button variant="ghost" size="sm" className="ml-2">
                          <Download className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>)}
                </div>}
            </ScrollArea>
          </>}
      </DialogContent>
    </Dialog>;
};