import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { 
  Plus, 
  X, 
  Trash2, 
  Eye, 
  EyeOff, 
  Target,
  ChevronUp,
  ChevronDown
} from 'lucide-react';
import { PolishRequirement } from '@/types/polish';

interface RequirementManagerProps {
  requirements: PolishRequirement[];
  onAddRequirement: (content: string) => boolean;
  onRemoveRequirement: (id: string) => void;
  onMoveRequirement: (id: string, direction: 'up' | 'down') => void;
  onToggleRequirement: (id: string) => void;
  onClearAll: () => void;
}

const RequirementManager: React.FC<RequirementManagerProps> = ({
  requirements,
  onAddRequirement,
  onRemoveRequirement,
  onMoveRequirement,
  onToggleRequirement,
  onClearAll
}) => {
  const [newRequirement, setNewRequirement] = useState('');

  const handleAddRequirement = () => {
    if (newRequirement.trim()) {
      const success = onAddRequirement(newRequirement);
      if (success) {
        setNewRequirement('');
      }
    }
  };

  const getCategoryColor = (category: string) => {
    const colors = {
      '文风调整': 'bg-purple-100 text-purple-800',
      '语法优化': 'bg-blue-100 text-blue-800',
      '情感表达': 'bg-pink-100 text-pink-800',
      '结构调整': 'bg-indigo-100 text-indigo-800',
      '词汇提升': 'bg-green-100 text-green-800',
      '节奏控制': 'bg-orange-100 text-orange-800',
      '描写增强': 'bg-cyan-100 text-cyan-800',
      '其他要求': 'bg-gray-100 text-gray-800'
    };
    return colors[category] || colors['其他要求'];
  };

  const activeRequirements = requirements.filter(req => req.isActive);

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <Target className="h-5 w-5 text-purple-600" />
          需求管理器
        </CardTitle>
      </CardHeader>

      <CardContent className="flex flex-col flex-1 space-y-4 p-4 pt-0">
        {/* 添加新需求 */}
        <div className="space-y-2">
          <Textarea
            placeholder="输入新的润色需求，例如：调整为更正式的文风..."
            value={newRequirement}
            onChange={(e) => setNewRequirement(e.target.value)}
            rows={2}
            className="resize-none"
          />
          <div className="flex gap-2">
            <Button
              onClick={handleAddRequirement}
              disabled={!newRequirement.trim()}
              size="sm"
              className="flex-1"
            >
              <Plus className="h-4 w-4 mr-1" />
              添加需求
            </Button>
            {requirements.length > 0 && (
              <Button
                onClick={onClearAll}
                variant="outline"
                size="sm"
                className="text-red-600 hover:text-red-700"
              >
                <Trash2 className="h-4 w-4 mr-1" />
                清空
              </Button>
            )}
          </div>
        </div>

        <Separator />

        {/* 排序说明 */}
        <div className="text-sm text-gray-600">
          <span>💡 使用上下箭头调整顺序，越靠上优先级越高</span>
        </div>

        {/* 需求列表 */}
        <div className="flex-1 min-h-0">
          <ScrollArea className="h-full">
            <div className="space-y-2 pr-2">
              {requirements.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Target className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>暂无润色需求</p>
                  <p className="text-xs mt-1">添加需求后可累积多个要求一起润色</p>
                </div>
              ) : (
                requirements.map((req, index) => (
                  <Card 
                    key={req.id} 
                    className={`p-3 border-l-4 border-l-purple-500 ${
                      req.isActive ? 'border-purple-200 bg-purple-50/30' : 'border-gray-200 bg-gray-50/50'
                    }`}
                  >
                    <div className="space-y-2">
                      {/* 头部：类别、排序按钮、操作 */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Badge 
                            variant="outline" 
                            className={`${getCategoryColor(req.category)} text-xs`}
                          >
                            {req.category}
                          </Badge>
                          <span className="text-xs text-gray-500">#{index + 1}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          {/* 排序按钮 */}
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0"
                            onClick={() => onMoveRequirement(req.id, 'up')}
                            disabled={index === 0}
                            title="向上移动"
                          >
                            <ChevronUp className="h-3 w-3" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0"
                            onClick={() => onMoveRequirement(req.id, 'down')}
                            disabled={index === requirements.length - 1}
                            title="向下移动"
                          >
                            <ChevronDown className="h-3 w-3" />
                          </Button>
                          {/* 启用/停用 */}
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0"
                            onClick={() => onToggleRequirement(req.id)}
                            title={req.isActive ? "停用此需求" : "启用此需求"}
                          >
                            {req.isActive ? (
                              <Eye className="h-3 w-3 text-green-600" />
                            ) : (
                              <EyeOff className="h-3 w-3 text-gray-400" />
                            )}
                          </Button>
                          {/* 删除 */}
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0 text-red-500 hover:text-red-700"
                            onClick={() => onRemoveRequirement(req.id)}
                            title="删除此需求"
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>

                      {/* 需求内容 */}
                      <p className={`text-sm ${req.isActive ? 'text-gray-900' : 'text-gray-500'}`}>
                        {req.content}
                      </p>

                      {/* 时间戳 */}
                      <p className="text-xs text-gray-400">
                        {new Date(req.timestamp).toLocaleString('zh-CN')}
                      </p>
                    </div>
                  </Card>
                ))
              )}
            </div>
          </ScrollArea>
        </div>

        {/* 提示信息 */}
        {activeRequirements.length > 0 && (
          <div className="text-xs text-purple-600 bg-purple-50 p-2 rounded">
            💡 AI 将按顺序考虑所有生效的需求进行润色，共 {activeRequirements.length} 个需求生效
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default RequirementManager;