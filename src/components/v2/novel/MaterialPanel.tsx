import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Plus, Trash2, FileText } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

interface Material {
  id: string;
  title: string;
  content: string;
  createdAt: string;
}

interface MaterialPanelProps {
  novelId: string;
}

export const MaterialPanel: React.FC<MaterialPanelProps> = ({ novelId }) => {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [newMaterialTitle, setNewMaterialTitle] = useState('');
  const [newMaterialContent, setNewMaterialContent] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  const handleAddMaterial = () => {
    if (!newMaterialTitle.trim() || !newMaterialContent.trim()) return;
    
    const newMaterial: Material = {
      id: Date.now().toString(),
      title: newMaterialTitle,
      content: newMaterialContent,
      createdAt: new Date().toISOString()
    };
    
    setMaterials(prev => [...prev, newMaterial]);
    setNewMaterialTitle('');
    setNewMaterialContent('');
    setIsAdding(false);
  };

  const handleDeleteMaterial = (id: string) => {
    setMaterials(prev => prev.filter(m => m.id !== id));
  };

  return (
    <Card className="h-full">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm flex items-center gap-2">
            <FileText className="w-4 h-4" />
            素材库
          </CardTitle>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setIsAdding(true)}
            className="h-6 px-2 text-xs"
          >
            <Plus className="w-3 h-3" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-2 pt-0 h-[calc(100%-4rem)] flex flex-col">
        {isAdding && (
          <div className="space-y-2 p-2 border rounded mb-2">
            <Input
              placeholder="素材标题"
              value={newMaterialTitle}
              onChange={(e) => setNewMaterialTitle(e.target.value)}
              className="h-6 text-xs"
            />
            <Textarea
              placeholder="素材内容"
              value={newMaterialContent}
              onChange={(e) => setNewMaterialContent(e.target.value)}
              className="min-h-16 text-xs"
            />
            <div className="flex gap-1">
              <Button
                size="sm"
                onClick={handleAddMaterial}
                className="h-6 px-2 text-xs"
              >
                保存
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setIsAdding(false)}
                className="h-6 px-2 text-xs"
              >
                取消
              </Button>
            </div>
          </div>
        )}
        
        <ScrollArea className="flex-1">
          <div className="space-y-2">
            {materials.map((material) => (
              <div key={material.id} className="p-2 border rounded text-xs">
                <div className="flex items-center justify-between mb-1">
                  <h4 className="font-medium truncate">{material.title}</h4>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleDeleteMaterial(material.id)}
                    className="h-4 w-4 p-0 text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
                <p className="text-muted-foreground line-clamp-3">{material.content}</p>
              </div>
            ))}
            {materials.length === 0 && !isAdding && (
              <div className="text-center text-muted-foreground text-xs py-4">
                暂无素材，点击上方按钮添加
              </div>
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
};