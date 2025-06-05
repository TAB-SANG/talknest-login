import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, Upload, Tags, ChevronLeft, PlusCircle, FileText, Save, Cloud, ChevronDown, ChevronUp } from 'lucide-react';
import { toast } from 'sonner';
import ImportDialog from '@/components/knowledge/ImportDialog';
import TagDimensionsSidebar from '@/components/knowledge/TagDimensionsSidebar';
import { TagDimensionsFileService } from '@/services/TagDimensionsFileService';
import { TagDimensionsFile } from '@/types/tagDimensionsFile';
import { useSettings } from '@/contexts/SettingsContext';
import { useAuth } from '@/hooks/useAuth';
import TagGenerationDialog from '@/components/knowledge/TagGenerationDialog';
import KnowledgeEntryForm from '@/components/knowledge/KnowledgeEntryForm';
import KnowledgeTable from '@/components/knowledge/KnowledgeTable';
import SimpleKnowledgeHeader from '@/components/knowledge/SimpleKnowledgeHeader';
import TagsCloudSync from '@/components/knowledge/TagsCloudSync';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';

// Define the type for a knowledge base entry
type KnowledgeEntry = {
  id: number;
  axis: string;
  tag: string;
  explanation: string | null;
  examples: string | null;
  created_at: string;
  updated_at: string;
};

const KnowledgeBase = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [entries, setEntries] = useState<KnowledgeEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const rowsPerPage = 20; // Show 20 entries per page
  const { settings } = useSettings();
  
  // Form state for creating/editing entries
  const [isOpenForm, setIsOpenForm] = useState(false);
  const [editingEntry, setEditingEntry] = useState<KnowledgeEntry | null>(null);

  // State for import dialog
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);

  // State for tag generation dialog
  const [isGenerateDialogOpen, setIsGenerateDialogOpen] = useState(false);

  // State for tag dimensions files
  const [tagDimensionsFiles, setTagDimensionsFiles] = useState<TagDimensionsFile[]>([]);
  const [selectedFile, setSelectedFile] = useState<TagDimensionsFile | null>(null);
  
  // State for file content view dialog
  const [isViewFileContentOpen, setIsViewFileContentOpen] = useState(false);
  const [viewingFile, setViewingFile] = useState<TagDimensionsFile | null>(null);
  const [editingFileContent, setEditingFileContent] = useState('');
  const [editingFileTags, setEditingFileTags] = useState<string[]>([]);

  // Cloud sync state
  const [showCloudSync, setShowCloudSync] = useState(false);

  // Load tag dimensions files
  useEffect(() => {
    refreshFiles();
  }, []);

  // Refresh files list
  const refreshFiles = () => {
    const files = TagDimensionsFileService.getAllFiles();
    setTagDimensionsFiles(files);
  };

  // 当组件卸载时清除状态
  useEffect(() => {
    return () => {
      setSelectedFile(null);
      setViewingFile(null);
    };
  }, []);

  // Fetch knowledge base entries
  const fetchEntries = async () => {
    setLoading(true);
    try {
      // Calculate the range for pagination
      const from = (currentPage - 1) * rowsPerPage;
      const to = from + rowsPerPage - 1;

      let query = supabase
        .from('knowledge_base')
        .select('*', { count: 'exact' });

      // Add search filter if there's a search term
      if (searchTerm) {
        query = query.or(
          `axis.ilike.%${searchTerm}%,tag.ilike.%${searchTerm}%,explanation.ilike.%${searchTerm}%`
        );
      }

      const { data, count, error } = await query
        .order('id', { ascending: true })
        .range(from, to);

      if (error) throw error;

      setEntries(data || []);
      setTotalPages(Math.ceil((count || 0) / rowsPerPage));
    } catch (error) {
      console.error('Error fetching knowledge base:', error);
      toast.error('获取标签库数据失败');
    } finally {
      setLoading(false);
    }
  };

  // Load entries when page or search term changes
  useEffect(() => {
    fetchEntries();
  }, [currentPage, searchTerm]);

  // Login handler
  const handleLogin = () => {
    navigate('/login');
  };

  // Mock cloud loading for demo
  const handleLoadFromCloud = async () => {
    setLoading(true);
    // Simulate cloud loading
    setTimeout(() => {
      setLoading(false);
      toast.success('从云端加载完成');
    }, 1000);
  };

  // Open form dialog for editing
  const handleEdit = (entry: KnowledgeEntry) => {
    setEditingEntry(entry);
    setIsOpenForm(true);
  };

  // Open form dialog for creating
  const handleCreate = () => {
    setEditingEntry(null);
    setIsOpenForm(true);
  };

  // Delete an entry
  const handleDelete = async (id: number) => {
    if (!confirm('确定要删除这个条目吗？')) return;

    try {
      const { error } = await supabase
        .from('knowledge_base')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      toast.success('知识库条目已删除');
      fetchEntries();
    } catch (error) {
      console.error('Error deleting entry:', error);
      toast.error('删除知识库条目失败');
    }
  };

  // Handle bulk import of knowledge base entries
  const handleBulkImport = async (entries: Array<{
    axis: string;
    tag: string;
    explanation?: string;
    examples?: string;
  }>) => {
    try {
      const formattedEntries = entries.map(entry => ({
        axis: entry.axis,
        tag: entry.tag,
        explanation: entry.explanation || null,
        examples: entry.examples || null
      }));

      const { error } = await supabase
        .from('knowledge_base')
        .insert(formattedEntries);

      if (error) throw error;

      toast.success(`成功导入 ${entries.length} 条知识库条目`);
      fetchEntries();
      return Promise.resolve();
    } catch (error) {
      console.error('Error importing entries:', error);
      toast.error('导入知识库条目失败');
      return Promise.reject(error);
    }
  };

  // Delete a file
  const handleFileDelete = (id: string) => {
    const success = TagDimensionsFileService.deleteFile(id);
    if (success) {
      if (selectedFile?.id === id) {
        setSelectedFile(null);
        setViewingFile(null);
        setIsViewFileContentOpen(false);
      }
      refreshFiles();
      toast.success('文件已删除');
    } else {
      toast.error('删除文件失败');
    }
  };

  // Rename a file
  const handleFileRename = (id: string, newName: string) => {
    const success = TagDimensionsFileService.renameFile(id, newName);
    if (success) {
      refreshFiles();
      if (selectedFile?.id === id) {
        setSelectedFile(prev => prev ? {...prev, name: newName} : null);
      }
      if (viewingFile?.id === id) {
        setViewingFile(prev => prev ? {...prev, name: newName} : null);
      }
    }
  };

  // Handle file content edit
  const handleFileContentEdit = (id: string, newContent: string, tags: string[]) => {
    const success = TagDimensionsFileService.updateFileContent(id, newContent, tags);
    if (success) {
      refreshFiles();
      if (selectedFile?.id === id) {
        setSelectedFile(prev => prev ? {...prev, content: newContent, tags} : null);
      }
      if (viewingFile?.id === id) {
        setViewingFile(prev => prev ? {...prev, content: newContent, tags} : null);
      }
      toast.success('文件内容已更新');
    } else {
      toast.error('更新文件内容失败');
    }
  };

  // Handle file selection
  const handleFileSelect = (file: TagDimensionsFile) => {
    setSelectedFile(file);
    setViewingFile(file);
    setEditingFileContent(file.content);
    setEditingFileTags(file.tags || []);
    setIsViewFileContentOpen(true);
  };

  // Save file content changes
  const saveFileContentChanges = () => {
    if (viewingFile) {
      handleFileContentEdit(viewingFile.id, editingFileContent, editingFileTags);
    }
  };

  // Extract tags from content
  const extractTagsFromContent = (content: string): string[] => {
    const tagMatch = content.match(/以下是生成的标签维度，请在写作时参考这些维度：\n(.+)/);
    if (tagMatch && tagMatch[1]) {
      return tagMatch[1].split('，').map(tag => tag.trim()).filter(Boolean);
    }
    return [];
  };

  // Update file content and extract tags
  const updateFileContentAndTags = (content: string) => {
    setEditingFileContent(content);
    const tags = extractTagsFromContent(content);
    setEditingFileTags(tags);
  };

  // Handle file creation from tag generation
  const handleFileCreated = () => {
    refreshFiles();
  };

  // Handle file update from tag generation
  const handleFileUpdated = (fileId: string, content: string, tags: string[]) => {
    refreshFiles();
    if (selectedFile?.id === fileId) {
      setSelectedFile(prev => prev ? {...prev, content, tags} : null);
    }
    if (viewingFile?.id === fileId) {
      setViewingFile(prev => prev ? {...prev, content, tags} : null);
      setEditingFileContent(content);
      setEditingFileTags(tags);
    }
  };

  // 处理从云端文件管理器传递的数据
  useEffect(() => {
    const state = location.state as any;
    if (state?.cloudFileData && state?.cloudFileName) {
      console.log('知识库页面接收到云端文件数据:', {
        fileName: state.cloudFileName,
        fileId: state.cloudFileId,
        subtype: state.cloudFileSubtype,
        dataKeys: Object.keys(state.cloudFileData)
      });

      try {
        const cloudData = state.cloudFileData;
        
        if (state.cloudFileSubtype === 'complete') {
          // 完整标签库数据
          if (Array.isArray(cloudData)) {
            // 直接加载知识库条目
            handleBulkImport(cloudData).then(() => {
              toast.success(`已从云端加载完整标签库: ${state.cloudFileName}`);
            }).catch((error) => {
              console.error('加载云端标签库失败:', error);
              toast.error('加载云端标签库失败');
            });
          } else {
            console.log('云端标签库数据格式不正确:', cloudData);
            toast.warning('云端标签库数据格式不正确');
          }
        } else if (state.cloudFileSubtype === 'selected') {
          // 选中的标签数据
          if (cloudData.knowledgeEntries && Array.isArray(cloudData.knowledgeEntries)) {
            handleBulkImport(cloudData.knowledgeEntries).then(() => {
              toast.success(`已从云端加载选中标签: ${state.cloudFileName}`);
            }).catch((error) => {
              console.error('加载云端选中标签失败:', error);
              toast.error('加载云端选中标签失败');
            });
          } else {
            console.log('云端选中标签数据格式不正确:', cloudData);
            toast.warning('云端选中标签数据格式不正确');
          }
        } else {
          // 其他格式的标签数据
          console.log('未识别的标签文件格式，数据内容:', cloudData);
          toast.warning(`标签文件格式未识别: ${state.cloudFileName}`);
        }
      } catch (error) {
        console.error('加载云端标签文件失败:', error);
        toast.error('加载云端标签文件失败');
      }

      // 清除导航状态以避免重复处理
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  return (
    <div className="min-h-screen bg-background flex">
      <div className="flex-grow container mx-auto py-6 px-4 overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => navigate('/dashboard')}
              className="rounded-full hover:bg-accent hover:text-accent-foreground transition-colors"
            >
              <ChevronLeft className="h-5 w-5" />
              <span className="sr-only">返回</span>
            </Button>
            <h1 className="text-2xl font-bold">标签库</h1>
          </div>
          <div className="flex items-center gap-2">
            <Button 
              onClick={() => setIsImportDialogOpen(true)}
              variant="outline"
              className="flex items-center gap-2"
            >
              <Upload className="h-4 w-4" />
              批量导入
            </Button>
            <Button 
              onClick={() => setIsGenerateDialogOpen(true)} 
              className="flex items-center gap-2"
            >
              <Tags className="h-4 w-4" />
              生成标签维度
            </Button>
          </div>
        </div>

        {/* 头部导航 */}
        <SimpleKnowledgeHeader 
          title="标签库"
          isLoading={loading}
          isUserLoggedIn={!!user}
          onLoadFromCloud={handleLoadFromCloud}
          onLogin={handleLogin}
        />

        {/* 云端同步面板 */}
        <div className="mb-6">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowCloudSync(!showCloudSync)}
            className="flex items-center space-x-1"
          >
            <Cloud className="h-4 w-4" />
            <span>云端同步</span>
            {showCloudSync ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </Button>
          
          {showCloudSync && (
            <div className="mt-3 p-4 border rounded-lg bg-gray-50 dark:bg-gray-800">
              <TagsCloudSync 
                knowledgeEntries={entries}
                onUploadSuccess={() => {
                  console.log('标签库上传成功');
                  setShowCloudSync(false);
                }}
              />
            </div>
          )}
        </div>

        <div className="flex justify-between items-center mb-4">
          <div className="relative w-72">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="搜索轴、标签或解释..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8"
            />
          </div>
          <Button onClick={handleCreate}>
            <PlusCircle className="mr-2 h-4 w-4" />
            添加新条目
          </Button>
        </div>

        <KnowledgeTable 
          entries={entries}
          loading={loading}
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onCreate={handleCreate}
        />

        {/* Entry Form Dialog */}
        <KnowledgeEntryForm
          open={isOpenForm}
          onOpenChange={setIsOpenForm}
          editingEntry={editingEntry}
          onSuccess={fetchEntries}
        />

        {/* Import Dialog */}
        <ImportDialog 
          open={isImportDialogOpen}
          onOpenChange={setIsImportDialogOpen}
          onImport={handleBulkImport}
        />

        {/* Generate Tags Dialog */}
        <TagGenerationDialog
          open={isGenerateDialogOpen}
          onOpenChange={setIsGenerateDialogOpen}
          tagsContext={settings?.tagsContext}
          tagsPrompt={settings?.tagsPrompt}
          existingFiles={tagDimensionsFiles}
          onFileCreated={handleFileCreated}
          onFileUpdated={handleFileUpdated}
        />

        {/* 查看/编辑文件内容对话框 */}
        <Dialog open={isViewFileContentOpen} onOpenChange={setIsViewFileContentOpen}>
          <DialogContent className="sm:max-w-[700px]">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                {viewingFile?.name || '标签维度文件'}
              </DialogTitle>
            </DialogHeader>
            <div className="py-4 space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">文件内容</label>
                <Textarea
                  value={editingFileContent}
                  onChange={(e) => updateFileContentAndTags(e.target.value)}
                  rows={10}
                  className="font-mono text-sm"
                />
              </div>

              {editingFileTags.length > 0 && (
                <div className="space-y-2">
                  <label className="text-sm font-medium">包含的标签</label>
                  <div className="flex flex-wrap gap-2 p-2 border rounded-md">
                    {editingFileTags.map((tag, index) => (
                      <div key={index} className="bg-primary/10 text-primary rounded-full px-3 py-1 text-sm">
                        {tag}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsViewFileContentOpen(false)}>
                取消
              </Button>
              <Button onClick={saveFileContentChanges}>
                <Save className="mr-2 h-4 w-4" />
                保存更改
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* 标签维度文件侧边栏 */}
      <TagDimensionsSidebar
        files={tagDimensionsFiles}
        onFileSelect={handleFileSelect}
        onFileDelete={handleFileDelete}
        onFileRename={handleFileRename}
        onFileContentEdit={handleFileContentEdit}
        selectedFileId={selectedFile?.id || null}
        onRefreshFiles={refreshFiles}
      />
    </div>
  );
};

export default KnowledgeBase;
