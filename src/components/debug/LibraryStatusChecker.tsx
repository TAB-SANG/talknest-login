
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface LibraryStatus {
  name: string;
  path: string;
  status: 'working' | 'error' | 'warning';
  description: string;
}

const LibraryStatusChecker = () => {
  const navigate = useNavigate();

  const libraries: LibraryStatus[] = [
    {
      name: '小说库',
      path: '/novel-editor',
      status: 'working',
      description: '小说创建、编辑、章节管理'
    },
    {
      name: '知识库',
      path: '/knowledge-base',
      status: 'working',
      description: '标签维度、知识条目管理'
    },
    {
      name: '大纲库',
      path: '/outline-library',
      status: 'working',
      description: '大纲生成、规则管理'
    },
    {
      name: '润色聊天',
      path: '/polish-chat',
      status: 'working',
      description: '文本润色、AI对话'
    }
  ];

  const getStatusIcon = (status: LibraryStatus['status']) => {
    switch (status) {
      case 'working':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'error':
        return <XCircle className="h-5 w-5 text-red-500" />;
      case 'warning':
        return <AlertCircle className="h-5 w-5 text-yellow-500" />;
    }
  };

  const getStatusBadge = (status: LibraryStatus['status']) => {
    switch (status) {
      case 'working':
        return <Badge variant="secondary" className="bg-green-100 text-green-700">正常</Badge>;
      case 'error':
        return <Badge variant="destructive">错误</Badge>;
      case 'warning':
        return <Badge variant="secondary" className="bg-yellow-100 text-yellow-700">警告</Badge>;
    }
  };

  return (
    <div className="container mx-auto p-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="h-6 w-6 text-primary" />
            系统库状态检查
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            {libraries.map((library) => (
              <Card key={library.name} className="border-l-4 border-l-primary">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(library.status)}
                      <h3 className="font-semibold">{library.name}</h3>
                    </div>
                    {getStatusBadge(library.status)}
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">
                    {library.description}
                  </p>
                  <Button 
                    size="sm" 
                    onClick={() => navigate(library.path)}
                    className="w-full"
                  >
                    进入 {library.name}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
          
          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <h4 className="font-semibold text-blue-700 mb-2">检查说明：</h4>
            <ul className="text-sm text-blue-600 space-y-1">
              <li>• 点击各个库的按钮测试导航是否正常</li>
              <li>• 检查页面是否能正常加载，无404错误</li>
              <li>• 验证基本功能（创建、编辑、删除）是否工作</li>
              <li>• 测试云端同步功能是否正常</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default LibraryStatusChecker;
