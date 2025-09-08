import React from 'react';
import { V2Layout } from '@/components/v2/layout/V2Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  BookOpen, 
  FileText, 
  List, 
  Calendar, 
  Package, 
  BookmarkMinus, 
  Copy,
  Plus,
  TrendingUp
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const navigate = useNavigate();

  const libraries = [
    {
      title: '小说库',
      icon: BookOpen,
      description: '管理您的小说作品',
      path: '/v2/novels',
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      stats: '0 部作品'
    },
    {
      title: '大纲库',
      icon: FileText,
      description: '存储和管理小说大纲',
      path: '/v2/outlines',
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      stats: '0 个大纲'
    },
    {
      title: '细纲库',
      icon: List,
      description: '详细的章节规划',
      path: '/v2/detailed-outlines',
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      stats: '0 个细纲'
    },
    {
      title: '章纲库',
      icon: Calendar,
      description: '单章节内容规划',
      path: '/v2/chapter-outlines',
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
      stats: '0 个章纲'
    },
    {
      title: '素材库',
      icon: Package,
      description: '写作素材和灵感收集',
      path: '/v2/materials',
      color: 'text-red-600',
      bgColor: 'bg-red-50',
      stats: '0 个素材'
    },
    {
      title: '摘要库',
      icon: BookmarkMinus,
      description: '拆书笔记和摘要',
      path: '/v2/summaries',
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-50',
      stats: '0 个摘要'
    },
    {
      title: '仿写库',
      icon: Copy,
      description: '仿写练习和参考',
      path: '/v2/imitations',
      color: 'text-teal-600',
      bgColor: 'bg-teal-50',
      stats: '0 个仿写'
    }
  ];

  return (
    <V2Layout>
      <div className="flex flex-col h-full">
        {/* 搜索栏 */}
        <div className="mb-6">
          <div className="max-w-2xl">
            <input 
              type="text" 
              placeholder="搜索内容..." 
              className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>

        {/* 主要操作按钮 */}
        <div className="flex gap-4 mb-8">
          <Button onClick={() => navigate('/v2/novels')}>
            新建作品
          </Button>
          <Button variant="outline" onClick={() => navigate('/v2/novels')}>
            本地导入作品
          </Button>
        </div>

        {/* 快速导航区域 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {libraries.map((library) => {
            const IconComponent = library.icon;
            return (
              <Card 
                key={library.title} 
                className="group hover:shadow-lg transition-all duration-300 cursor-pointer border-2 hover:border-primary/20"
                onClick={() => navigate(library.path)}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${library.bgColor}`}>
                      <IconComponent className={`w-6 h-6 ${library.color}`} />
                    </div>
                    <div className="flex-1">
                      <CardTitle className="text-lg group-hover:text-primary transition-colors">
                        {library.title}
                      </CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">
                        {library.stats}
                      </p>
                    </div>
                  </div>
                </CardHeader>
              </Card>
            );
          })}
        </div>
      </div>
    </V2Layout>
  );
};

export default Dashboard;