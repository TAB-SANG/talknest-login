
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from 'sonner';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { 
  Search, 
  FileText, 
  Database, 
  PlusCircle, 
  ArrowLeft, 
  Tags,
  Upload,
  ChevronLeft
} from 'lucide-react';
import ImportDialog from '@/components/knowledge/ImportDialog';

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
  const [entries, setEntries] = useState<KnowledgeEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const rowsPerPage = 20; // Show 20 entries per page
  
  // Form state for creating/editing entries
  const [isOpenForm, setIsOpenForm] = useState(false);
  const [editingEntry, setEditingEntry] = useState<KnowledgeEntry | null>(null);
  const [formData, setFormData] = useState({
    axis: '',
    tag: '',
    explanation: '',
    examples: ''
  });

  // State for import dialog
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);

  // State for tag generation dialog
  const [isGenerateDialogOpen, setIsGenerateDialogOpen] = useState(false);
  const [promptText, setPromptText] = useState('');
  const [generatedTags, setGeneratedTags] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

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
      toast.error('获取知识库数据失败');
    } finally {
      setLoading(false);
    }
  };

  // Load entries when page or search term changes
  useEffect(() => {
    fetchEntries();
  }, [currentPage, searchTerm]);

  // Handle form input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Reset form data
  const resetForm = () => {
    setFormData({
      axis: '',
      tag: '',
      explanation: '',
      examples: ''
    });
    setEditingEntry(null);
  };

  // Open form dialog for editing
  const handleEdit = (entry: KnowledgeEntry) => {
    setEditingEntry(entry);
    setFormData({
      axis: entry.axis,
      tag: entry.tag,
      explanation: entry.explanation || '',
      examples: entry.examples || ''
    });
    setIsOpenForm(true);
  };

  // Open form dialog for creating
  const handleCreate = () => {
    resetForm();
    setIsOpenForm(true);
  };

  // Save entry (create or update)
  const handleSave = async () => {
    try {
      if (!formData.axis || !formData.tag) {
        toast.error('轴和标签是必填项');
        return;
      }

      if (editingEntry) {
        // Update existing entry
        const { error } = await supabase
          .from('knowledge_base')
          .update({
            axis: formData.axis,
            tag: formData.tag,
            explanation: formData.explanation || null,
            examples: formData.examples || null,
            updated_at: new Date().toISOString()
          })
          .eq('id', editingEntry.id);

        if (error) throw error;
        toast.success('知识库条目已更新');
      } else {
        // Create new entry
        const { error } = await supabase
          .from('knowledge_base')
          .insert({
            axis: formData.axis,
            tag: formData.tag,
            explanation: formData.explanation || null,
            examples: formData.examples || null
          });

        if (error) throw error;
        toast.success('知识库条目已创建');
      }

      setIsOpenForm(false);
      resetForm();
      fetchEntries();
    } catch (error) {
      console.error('Error saving entry:', error);
      toast.error('保存知识库条目失败');
    }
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

  // Generate tags using Tag Dimensions AI
  const generateTags = async () => {
    if (!promptText.trim()) {
      toast.error('请输入提示词');
      return;
    }

    setIsGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke('tags-ai', {
        body: { prompt: promptText }
      });

      if (error) throw error;
      
      setGeneratedTags(data.tags || []);
      toast.success('标签生成成功');
    } catch (error) {
      console.error('Error generating tags:', error);
      toast.error('生成标签失败');
    } finally {
      setIsGenerating(false);
    }
  };

  // Format tags for other AI systems
  const getFormattedTags = () => {
    if (generatedTags.length === 0) return '';
    
    return `以下是生成的标签维度，请在写作时参考这些维度：\n${generatedTags.join('，')}`;
  };

  return (
    <div className="container mx-auto py-6 px-4">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => navigate('/')}
            className="rounded-full hover:bg-accent hover:text-accent-foreground transition-colors"
          >
            <ChevronLeft className="h-5 w-5" />
            <span className="sr-only">返回</span>
          </Button>
          <h1 className="text-2xl font-bold">标签维度知识库</h1>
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

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[80px]">编号</TableHead>
              <TableHead className="w-[180px]">所属轴</TableHead>
              <TableHead className="w-[180px]">标签</TableHead>
              <TableHead>标签解释</TableHead>
              <TableHead>标签示例</TableHead>
              <TableHead className="w-[120px] text-right">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-10">
                  <div className="flex justify-center">
                    <div className="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full"></div>
                  </div>
                  <div className="mt-2">加载中...</div>
                </TableCell>
              </TableRow>
            ) : entries.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-10">
                  <Database className="mx-auto h-12 w-12 text-muted-foreground opacity-50" />
                  <div className="mt-2 text-lg">
                    {searchTerm ? '没有找到匹配的条目' : '知识库中还没有条目'}
                  </div>
                  <Button 
                    variant="outline" 
                    className="mt-4"
                    onClick={handleCreate}
                  >
                    添加第一个条目
                  </Button>
                </TableCell>
              </TableRow>
            ) : (
              entries.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell>{entry.id}</TableCell>
                  <TableCell>{entry.axis}</TableCell>
                  <TableCell>{entry.tag}</TableCell>
                  <TableCell className="max-w-[300px] truncate">
                    {entry.explanation}
                  </TableCell>
                  <TableCell className="max-w-[300px] truncate">
                    {entry.examples}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => handleEdit(entry)}
                      >
                        编辑
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => handleDelete(entry.id)}
                        className="text-destructive hover:text-destructive"
                      >
                        删除
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
        
        {/* Pagination */}
        {totalPages > 1 && (
          <div className="py-4 px-2 border-t">
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious 
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    className={currentPage === 1 ? "pointer-events-none opacity-50" : ""}
                  />
                </PaginationItem>
                
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  // Show pages around current page
                  const pageOffset = Math.max(0, currentPage - 3);
                  const pageNum = i + 1 + pageOffset;
                  if (pageNum > totalPages) return null;
                  
                  return (
                    <PaginationItem key={pageNum}>
                      <PaginationLink
                        isActive={currentPage === pageNum}
                        onClick={() => setCurrentPage(pageNum)}
                      >
                        {pageNum}
                      </PaginationLink>
                    </PaginationItem>
                  );
                })}
                
                {totalPages > 5 && currentPage < totalPages - 2 && (
                  <PaginationItem>
                    <span className="px-2">...</span>
                  </PaginationItem>
                )}
                
                {totalPages > 5 && currentPage < totalPages - 1 && (
                  <PaginationItem>
                    <PaginationLink onClick={() => setCurrentPage(totalPages)}>
                      {totalPages}
                    </PaginationLink>
                  </PaginationItem>
                )}
                
                <PaginationItem>
                  <PaginationNext 
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    className={currentPage === totalPages ? "pointer-events-none opacity-50" : ""}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
        )}
      </div>

      {/* Form Dialog */}
      <Dialog open={isOpenForm} onOpenChange={setIsOpenForm}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>
              {editingEntry ? '编辑知识库条目' : '添加知识库条目'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">所属轴 *</label>
                <Input
                  name="axis"
                  value={formData.axis}
                  onChange={handleInputChange}
                  placeholder="例：情节、风格、主题"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">标签 *</label>
                <Input
                  name="tag"
                  value={formData.tag}
                  onChange={handleInputChange}
                  placeholder="例：复仇、成长、冒险"
                  required
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">标签解释</label>
              <Textarea
                name="explanation"
                value={formData.explanation}
                onChange={handleInputChange}
                placeholder="详细解释这个标签的含义..."
                rows={3}
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">标签示例</label>
              <Textarea
                name="examples"
                value={formData.examples}
                onChange={handleInputChange}
                placeholder="提供一些使用这个标签的例子..."
                rows={3}
              />
            </div>
          </div>
          
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsOpenForm(false)}>
              取消
            </Button>
            <Button onClick={handleSave}>
              保存
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Import Dialog */}
      <ImportDialog 
        open={isImportDialogOpen}
        onOpenChange={setIsImportDialogOpen}
        onImport={handleBulkImport}
      />

      {/* Generate Tags Dialog */}
      <Dialog open={isGenerateDialogOpen} onOpenChange={setIsGenerateDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>生成标签维度</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">输入提示词</label>
              <Textarea
                value={promptText}
                onChange={(e) => setPromptText(e.target.value)}
                placeholder="描述你想要的小说类型、风格、主题或其他方面..."
                rows={4}
              />
              <p className="text-xs text-muted-foreground">提示：提供更详细的描述可以获得更准确的标签</p>
            </div>

            <Button 
              onClick={generateTags} 
              disabled={isGenerating || !promptText.trim()}
              className="w-full"
            >
              {isGenerating ? (
                <>
                  <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent"></div>
                  生成中...
                </>
              ) : (
                <>
                  <Tags className="mr-2 h-4 w-4" />
                  生成标签维度
                </>
              )}
            </Button>

            {generatedTags.length > 0 && (
              <div className="space-y-2 mt-4">
                <label className="text-sm font-medium">生成的标签维度</label>
                <div className="p-3 bg-muted rounded-md">
                  <div className="flex flex-wrap gap-2">
                    {generatedTags.map((tag, index) => (
                      <div key={index} className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm">
                        {tag}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {generatedTags.length > 0 && (
              <div className="space-y-2">
                <label className="text-sm font-medium">可供其他AI系统使用的格式</label>
                <Textarea
                  value={getFormattedTags()}
                  readOnly
                  rows={4}
                  className="font-mono text-sm"
                />
                <div className="flex justify-end">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => {
                      navigator.clipboard.writeText(getFormattedTags());
                      toast.success('已复制到剪贴板');
                    }}
                  >
                    复制
                  </Button>
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default KnowledgeBase;
