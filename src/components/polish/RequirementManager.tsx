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
  AlertTriangle,
  CheckCircle,
  Target,
  Clock
} from 'lucide-react';
import { PolishRequirement } from '@/types/polish';

interface RequirementManagerProps {
  requirements: PolishRequirement[];
  onAddRequirement: (content: string) => boolean;
  onRemoveRequirement: (id: string) => void;
  onToggleRequirement: (id: string) => void;
  onClearAll: () => void;
  stats: {
    active: number;
    total: number;
    categories: number;
  };
}

const RequirementManager: React.FC<RequirementManagerProps> = ({
  requirements,
  onAddRequirement,
  onRemoveRequirement,
  onToggleRequirement,
  onClearAll,
  stats
}) => {
  const [newRequirement, setNewRequirement] = useState('');
  const [showInactive, setShowInactive] = useState(false);

  const handleAddRequirement = () => {
    if (newRequirement.trim()) {
      const success = onAddRequirement(newRequirement);
      if (success) {
        setNewRequirement('');
      }
    }
  };

  const getPriorityColor = (priority: number) => {
    switch (priority) {
      case 1: return 'bg-red-500 text-white border-red-500 shadow-sm';
      case 2: return 'bg-orange-500 text-white border-orange-500 shadow-sm';
      case 3: return 'bg-blue-500 text-white border-blue-500 shadow-sm';
      default: return 'bg-gray-400 text-white border-gray-400';
    }
  };

  const getPriorityLabel = (priority: number) => {
    switch (priority) {
      case 1: return '🔥 高';
      case 2: return '⚡ 中';
      case 3: return '📌 低';
      default: return '❓ 未知';
    }
  };

  const getPriorityIcon = (priority: number) => {
    switch (priority) {
      case 1: return <AlertTriangle className="h-3 w-3" />;
      case 2: return <Target className="h-3 w-3" />;
      case 3: return <Clock className="h-3 w-3" />;
      default: return null;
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

  const filteredRequirements = showInactive 
    ? requirements 
    : requirements.filter(req => req.isActive);

  // 优先级排序：高优先级在前，然后按激活状态，最后按时间
  const sortedRequirements = [...filteredRequirements].sort((a, b) => {
    // 首先按优先级排序（1=高优先级在前）
    if (a.priority !== b.priority) {
      return a.priority - b.priority;
    }
    // 优先级相同时，激活的在前
    if (a.isActive !== b.isActive) {
      return a.isActive ? -1 : 1;
    }
    // 最后按时间倒序（新的在前）
    return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
  });

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <Target className="h-5 w-5 text-purple-600" />
          需求管理器
        </CardTitle>
        
        {/* 统计信息 */}
        <div className="flex items-center gap-4 text-sm text-gray-600">
          <div className="flex items-center gap-1">
            <CheckCircle className="h-4 w-4 text-green-500" />
            <span>{stats.active} 个生效</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="h-4 w-4 text-gray-400" />
            <span>{stats.total} 个总计</span>
          </div>
          <div className="flex items-center gap-1">
            <AlertTriangle className="h-4 w-4 text-orange-500" />
            <span>{stats.categories} 个类别</span>
          </div>
        </div>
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

        {/* 显示设置 */}
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">显示设置</span>
          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-600">显示已停用</label>
            <Switch
              checked={showInactive}
              onCheckedChange={setShowInactive}
            />
          </div>
        </div>

        {/* 需求列表 */}
        <div className="flex-1 min-h-0">
          <ScrollArea className="h-full">
            <div className="space-y-2 pr-2">
              {sortedRequirements.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Target className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>暂无润色需求</p>
                  <p className="text-xs mt-1">添加需求后可累积多个要求一起润色</p>
                </div>
              ) : (
                sortedRequirements.map((req) => (
                  <Card 
                    key={req.id} 
                    className={`p-3 border-l-4 ${
                      req.priority === 1 ? 'border-l-red-500' : 
                      req.priority === 2 ? 'border-l-orange-500' : 'border-l-blue-500'
                    } ${req.isActive ? 'border-purple-200 bg-purple-50/30' : 'border-gray-200 bg-gray-50/50'}`}
                  >
                    <div className="space-y-2">
                      {/* 头部：优先级、类别、操作 */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Badge 
                            className={`${getPriorityColor(req.priority)} font-medium flex items-center gap-1`}
                          >
                            {getPriorityIcon(req.priority)}
                            {getPriorityLabel(req.priority)}
                          </Badge>
                          <Badge 
                            variant="outline" 
                            className={`${getCategoryColor(req.category)} text-xs`}
                          >
                            {req.category}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-1">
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
        {stats.active > 0 && (
          <div className="text-xs text-purple-600 bg-purple-50 p-2 rounded">
            💡 AI 将同时考虑所有生效的需求进行润色，确保结果符合您的全部要求
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default RequirementManager;