
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { SidebarSimple, SidebarHeader, SidebarContent } from '@/components/ui/sidebar-simple';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useOutline } from '@/contexts/OutlineContext';
import { FileText, FolderPlus, Trash2, Edit, Plus } from 'lucide-react';
import { toast } from 'sonner';

const OutlineSidebar = () => {
  const { 
    outlineFiles, 
    outlineCollections, 
    selectFile, 
    selectCollection, 
    selectedFileId, 
    selectedCollectionId,
    createOutlineCollection,
    deleteOutlineFile,
    deleteOutlineCollection
  } = useOutline();
  
  const [isExpanded, setIsExpanded] = useState(true);
  const [activeTab, setActiveTab] = useState("files");
  const [newCollectionDialogOpen, setNewCollectionDialogOpen] = useState(false);
  const [newCollectionName, setNewCollectionName] = useState('');

  const handleNewCollection = async () => {
    if (!newCollectionName.trim()) {
      toast.error('请输入集合名称');
      return;
    }

    try {
      await createOutlineCollection(newCollectionName);
      setNewCollectionDialogOpen(false);
      setNewCollectionName('');
    } catch (error) {
      console.error('创建集合失败:', error);
    }
  };

  const handleDeleteFile = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('确定要删除这个大纲文件吗？')) {
      await deleteOutlineFile(id);
    }
  };

  const handleDeleteCollection = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('确定要删除这个大纲集合吗？')) {
      await deleteOutlineCollection(id);
    }
  };

  return (
    <>
      <SidebarSimple
        title="大纲库"
        defaultExpanded={true}
        onExpandChange={setIsExpanded}
        className="border-r"
      >
        <SidebarHeader>
          {isExpanded && (
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid grid-cols-2 w-full">
                <TabsTrigger value="files">大纲</TabsTrigger>
                <TabsTrigger value="collections">集合</TabsTrigger>
              </TabsList>
            </Tabs>
          )}
        </SidebarHeader>
        <SidebarContent>
          {isExpanded && (
            <>
              {activeTab === "files" && (
                <div className="space-y-4 p-2">
                  <div className="flex justify-between items-center">
                    <h3 className="text-sm font-medium">大纲列表</h3>
                  </div>
                  <ScrollArea className="h-[calc(100vh-150px)]">
                    <div className="space-y-1">
                      {outlineFiles.length === 0 ? (
                        <div className="text-center py-4 text-sm text-muted-foreground">
                          暂无大纲文件
                        </div>
                      ) : (
                        outlineFiles.map((file) => (
                          <div
                            key={file.id}
                            className={`flex items-center justify-between p-2 rounded-md cursor-pointer ${
                              selectedFileId === file.id ? 'bg-accent' : 'hover:bg-accent/50'
                            }`}
                            onClick={() => {
                              selectFile(file.id);
                              selectCollection(null);
                            }}
                          >
                            <div className="flex items-center">
                              <FileText className="h-4 w-4 mr-2" />
                              <span className="text-sm truncate max-w-[140px]">
                                {file.name}
                              </span>
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 opacity-50 hover:opacity-100"
                              onClick={(e) => handleDeleteFile(file.id, e)}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        ))
                      )}
                    </div>
                  </ScrollArea>
                </div>
              )}

              {activeTab === "collections" && (
                <div className="space-y-4 p-2">
                  <div className="flex justify-between items-center">
                    <h3 className="text-sm font-medium">大纲集合</h3>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-7"
                      onClick={() => setNewCollectionDialogOpen(true)}
                    >
                      <Plus className="h-3 w-3 mr-1" />
                      新建
                    </Button>
                  </div>
                  <ScrollArea className="h-[calc(100vh-150px)]">
                    <div className="space-y-1">
                      {outlineCollections.length === 0 ? (
                        <div className="text-center py-4 text-sm text-muted-foreground">
                          暂无大纲集合
                        </div>
                      ) : (
                        outlineCollections.map((collection) => (
                          <div
                            key={collection.id}
                            className={`flex items-center justify-between p-2 rounded-md cursor-pointer ${
                              selectedCollectionId === collection.id ? 'bg-accent' : 'hover:bg-accent/50'
                            }`}
                            onClick={() => {
                              selectCollection(collection.id);
                              selectFile(null);
                            }}
                          >
                            <div className="flex items-center">
                              <FolderPlus className="h-4 w-4 mr-2" />
                              <span className="text-sm truncate max-w-[140px]">
                                {collection.name}
                                <span className="text-xs ml-1 text-muted-foreground">
                                  ({collection.outlines.length})
                                </span>
                              </span>
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 opacity-50 hover:opacity-100"
                              onClick={(e) => handleDeleteCollection(collection.id, e)}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        ))
                      )}
                    </div>
                  </ScrollArea>
                </div>
              )}
            </>
          )}
        </SidebarContent>
      </SidebarSimple>

      {/* 创建新集合对话框 */}
      <Dialog open={newCollectionDialogOpen} onOpenChange={setNewCollectionDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>创建新集合</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">集合名称</Label>
              <Input
                id="name"
                value={newCollectionName}
                onChange={e => setNewCollectionName(e.target.value)}
                placeholder="输入集合名称"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setNewCollectionDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handleNewCollection}>创建</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default OutlineSidebar;
