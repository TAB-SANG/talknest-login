import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Search, Plus, Eye, Edit3, Download, ArrowLeft, FileText, Save, X } from 'lucide-react';
import { SimpleRuleService } from '@/services/SimpleRuleService';
import { OutlineFileService } from '@/services/OutlineFileService';
import { ChapterOutlineService } from '@/services/ChapterOutlineService';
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
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'list' | 'preview' | 'edit'>('list');
  const [selectedFile, setSelectedFile] = useState<LibraryFile | null>(null);
  const [editContent, setEditContent] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  // 过滤文件
  const filteredFiles = files.filter(file => 
    file.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    file.content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // 加载文件
  const loadFiles = async () => {
    setLoading(true);
    try {
      let loadedFiles: LibraryFile[] = [];
      
      switch (libraryType) {
        case 'outline':
        case 'detailed':
          const rules = await SimpleRuleService.getAllRules(libraryType);
          loadedFiles = rules.map(rule => ({
            id: rule.id,
            name: rule.name,
            content: rule.content,
            createdAt: new Date(rule.createdAt),
            type: libraryType
          }));
          break;
          
        case 'material':
          
        case 'chapter':
          const chapterOutlines = await ChapterOutlineService.getAllFiles();
          loadedFiles = chapterOutlines.map(outline => ({
            id: outline.id,
            name: outline.name,
            content: outline.textContent || '',
            createdAt: new Date(outline.createdAt),
            type: 'chapter'
          }));
          break;
          
        case 'summary':
        case 'imitation':
          // TODO: 实现摘要和仿写的数据加载
          loadedFiles = [];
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
    setViewMode('preview');
    setIsEditing(false);
  };

  // 处理编辑
  const handleEdit = () => {
    setIsEditing(true);
    setViewMode('edit');
  };

  // 保存编辑
  const handleSaveEdit = async () => {
    if (!selectedFile || !isEditing) return;
    
    try {
      // TODO: 实现保存逻辑
      setSelectedFile({ ...selectedFile, content: editContent });
      setIsEditing(false);
      setViewMode('preview');
      toast.success('保存成功');
    } catch (error) {
      console.error('保存失败:', error);
      toast.error('保存失败');
    }
  };

  // 取消编辑
  const handleCancelEdit = () => {
    setEditContent(selectedFile?.content || '');
    setIsEditing(false);
    setViewMode('preview');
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
    setIsEditing(false);
  };

  // 导入新文件
  const handleImportNewFile = () => {
    // TODO: 实现导入新文件的逻辑
    toast.info('导入新文件功能开发中');
  };

  useEffect(() => {
    if (open) {
      loadFiles();
      setViewMode('list');
      setSelectedFile(null);
      setSearchTerm('');
    }
  }, [open, libraryType]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {viewMode !== 'list' && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleBackToList}
                className="p-1"
              >
                <ArrowLeft className="w-4 h-4" />
              </Button>
            )}
            <FileText className="w-5 h-5" />
            {getLibraryTitle()}
            {viewMode !== 'list' && selectedFile && (
              <>
                <span className="text-muted-foreground">/</span>
                <span className="text-base font-normal">{selectedFile.name}</span>
              </>
            )}
          </DialogTitle>
        </DialogHeader>

        {/* 文件列表视图 */}
        {viewMode === 'list' && (
          <>
            <div className="flex gap-2 mb-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="搜索文件..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Button onClick={handleImportNewFile} variant="outline">
                <Plus className="w-4 h-4 mr-2" />
                导入新文件
              </Button>
            </div>

            <ScrollArea className="flex-1">
              {loading ? (
                <div className="text-center py-8 text-muted-foreground">加载中...</div>
              ) : filteredFiles.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  {files.length === 0 ? '暂无文件' : '没有找到匹配的文件'}
                </div>
              ) : (
                <div className="space-y-2">
                  {filteredFiles.map((file) => (
                    <div
                      key={file.id}
                      className="border rounded-lg p-3 hover:bg-accent cursor-pointer transition-colors"
                      onClick={() => handleFileSelect(file)}
                    >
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
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </>
        )}

        {/* 预览视图 */}
        {viewMode === 'preview' && selectedFile && (
          <>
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
                <Button variant="outline" onClick={handleEdit}>
                  <Edit3 className="w-4 h-4 mr-2" />
                  编辑
                </Button>
                <Button onClick={handleImport}>
                  <Download className="w-4 h-4 mr-2" />
                  导入
                </Button>
              </div>
            </div>
            
            <ScrollArea className="flex-1 border rounded-lg p-4">
              <div className="whitespace-pre-wrap">{selectedFile.content}</div>
            </ScrollArea>
          </>
        )}

        {/* 编辑视图 */}
        {viewMode === 'edit' && selectedFile && isEditing && (
          <>
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2">
                <Badge variant="secondary">编辑中</Badge>
                <span className="text-sm text-muted-foreground">
                  {selectedFile.name}
                </span>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={handleCancelEdit}>
                  <X className="w-4 h-4 mr-2" />
                  取消
                </Button>
                <Button onClick={handleSaveEdit}>
                  <Save className="w-4 h-4 mr-2" />
                  保存
                </Button>
              </div>
            </div>
            
            <Textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              className="flex-1 min-h-[400px] resize-none"
              placeholder="编辑内容..."
            />
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};