
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { OutlineCollection, GeneratedOutline } from '@/types/outlineFile';
import { useOutline } from '@/contexts/OutlineContext';
import { useOutlineAi } from '@/hooks/useOutlineAi';
import { Edit, Save, Trash2, Plus, FileText } from 'lucide-react';
import { toast } from 'sonner';

interface OutlineCollectionViewerProps {
  collection: OutlineCollection;
}

const OutlineCollectionViewer = ({ collection }: OutlineCollectionViewerProps) => {
  const { updateOutlineCollection, removeOutlineFromCollection } = useOutline();
  const { generateOutline, isGenerating } = useOutlineAi();
  
  const [isEditingName, setIsEditingName] = useState(false);
  const [name, setName] = useState(collection.name);
  const [selectedOutlineId, setSelectedOutlineId] = useState<string | null>(null);
  const [isAddingOutline, setIsAddingOutline] = useState(false);
  const [newOutlineTitle, setNewOutlineTitle] = useState('');
  const [newOutlineContent, setNewOutlineContent] = useState('');
  const [isGenerationDialogOpen, setIsGenerationDialogOpen] = useState(false);
  const [generationPrompt, setGenerationPrompt] = useState('');

  const handleSaveName = async () => {
    if (!name.trim()) {
      toast.error('集合名称不能为空');
      return;
    }

    try {
      await updateOutlineCollection(collection.id, { name });
      setIsEditingName(false);
      toast.success('集合名称已更新');
    } catch (error) {
      console.error('更新集合名称失败:', error);
      toast.error('更新集合名称失败');
    }
  };

  const handleAddOutline = async () => {
    if (!newOutlineTitle.trim()) {
      toast.error('大纲标题不能为空');
      return;
    }

    try {
      const newOutline: GeneratedOutline = {
        id: crypto.randomUUID(),
        title: newOutlineTitle,
        content: newOutlineContent
      };
      
      await updateOutlineCollection(collection.id, {
        outlines: [...collection.outlines, newOutline]
      });
      
      setIsAddingOutline(false);
      setNewOutlineTitle('');
      setNewOutlineContent('');
      toast.success('大纲已添加');
    } catch (error) {
      console.error('添加大纲失败:', error);
      toast.error('添加大纲失败');
    }
  };

  const handleDeleteOutline = async (id: string) => {
    if (confirm('确定要删除这个大纲吗？')) {
      try {
        await removeOutlineFromCollection(collection.id, id);
        if (selectedOutlineId === id) {
          setSelectedOutlineId(null);
        }
      } catch (error) {
        console.error('删除大纲失败:', error);
        toast.error('删除大纲失败');
      }
    }
  };

  const handleGenerateOutline = async () => {
    if (!generationPrompt.trim()) {
      toast.error('请输入生成提示');
      return;
    }

    try {
      const result = await generateOutline(generationPrompt);
      if (result) {
        const updatedOutlines = [...collection.outlines];
        if (updatedOutlines.length >= 20) {
          updatedOutlines.shift(); // 移除最旧的大纲
        }
        updatedOutlines.push(result);
        
        await updateOutlineCollection(collection.id, {
          outlines: updatedOutlines
        });
        
        setIsGenerationDialogOpen(false);
        setGenerationPrompt('');
        toast.success('大纲生成成功');
      }
    } catch (error) {
      console.error('生成大纲失败:', error);
    }
  };

  const selectedOutline = selectedOutlineId
    ? collection.outlines.find(o => o.id === selectedOutlineId)
    : null;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex-1">
          {isEditingName ? (
            <div className="flex gap-2 items-center">
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="text-xl font-bold max-w-md"
              />
              <Button size="sm" onClick={handleSaveName}>
                <Save className="h-4 w-4 mr-2" />
                保存
              </Button>
            </div>
          ) : (
            <div className="flex gap-2 items-center">
              <h2 className="text-xl font-bold">{collection.name}</h2>
              <Button variant="ghost" size="icon" onClick={() => setIsEditingName(true)}>
                <Edit className="h-4 w-4" />
              </Button>
            </div>
          )}
          <p className="text-sm text-muted-foreground">
            创建于 {new Date(collection.createdAt).toLocaleDateString()} · 
            包含 {collection.outlines.length} 个大纲 (最多 20 个)
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => setIsGenerationDialogOpen(true)}>
            生成大纲
          </Button>
          <Button variant="outline" onClick={() => setIsAddingOutline(true)}>
            <Plus className="h-4 w-4 mr-2" />
            添加大纲
          </Button>
        </div>
      </div>

      {selectedOutline ? (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium">{selectedOutline.title}</h3>
            <Button variant="ghost" onClick={() => setSelectedOutlineId(null)}>
              返回列表
            </Button>
          </div>
          <Textarea
            value={selectedOutline.content}
            readOnly
            className="min-h-[400px]"
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {collection.outlines.length === 0 ? (
            <div className="col-span-full text-center py-8 text-muted-foreground">
              <FileText className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>此集合中暂无大纲</p>
              <p className="text-sm">点击"添加大纲"或"生成大纲"按钮添加内容</p>
            </div>
          ) : (
            collection.outlines.map((outline) => (
              <Card key={outline.id} className="overflow-hidden">
                <CardContent className="p-0">
                  <div className="p-4">
                    <h3 className="font-medium truncate">{outline.title}</h3>
                    <p className="text-muted-foreground text-sm mt-1 line-clamp-3">
                      {outline.content.slice(0, 150)}
                      {outline.content.length > 150 ? '...' : ''}
                    </p>
                  </div>
                  <div className="border-t flex">
                    <Button 
                      variant="ghost" 
                      className="flex-1 rounded-none py-2 h-10"
                      onClick={() => setSelectedOutlineId(outline.id)}
                    >
                      查看
                    </Button>
                    <div className="border-l h-10" />
                    <Button 
                      variant="ghost" 
                      className="rounded-none py-2 h-10 text-red-500 hover:text-red-600"
                      onClick={() => handleDeleteOutline(outline.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}

      {/* 添加大纲对话框 */}
      <Dialog open={isAddingOutline} onOpenChange={setIsAddingOutline}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>添加大纲</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="outline-title">大纲标题</Label>
              <Input
                id="outline-title"
                value={newOutlineTitle}
                onChange={e => setNewOutlineTitle(e.target.value)}
                placeholder="输入大纲标题"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="outline-content">大纲内容</Label>
              <Textarea
                id="outline-content"
                value={newOutlineContent}
                onChange={e => setNewOutlineContent(e.target.value)}
                placeholder="输入大纲内容"
                className="min-h-[200px]"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddingOutline(false)}>
              取消
            </Button>
            <Button onClick={handleAddOutline}>
              添加
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 生成大纲对话框 */}
      <Dialog open={isGenerationDialogOpen} onOpenChange={setIsGenerationDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>生成大纲</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="generation-prompt">生成提示</Label>
              <Textarea
                id="generation-prompt"
                value={generationPrompt}
                onChange={e => setGenerationPrompt(e.target.value)}
                placeholder="请描述您想要生成的大纲内容，例如：科幻小说，太空探索主题，包含五章节"
                className="min-h-[150px]"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsGenerationDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handleGenerateOutline} disabled={isGenerating}>
              {isGenerating ? '生成中...' : '生成大纲'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default OutlineCollectionViewer;
