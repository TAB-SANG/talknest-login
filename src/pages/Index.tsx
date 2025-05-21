
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, Book, Settings, Database, FileUp } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

const Index = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleNavigation = (path: string) => {
    navigate(path);
  };

  return (
    <div className="container mx-auto py-10">
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-bold purple-gradient-text mb-2">小说创作助手</h1>
        <p className="text-muted-foreground">
          欢迎回来, {user?.email || '创作者'}! 选择一个功能开始创作。
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* 小说库卡片 */}
        <Card className="hover:shadow-lg transition-shadow cursor-pointer card-3d">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Book className="h-5 w-5" />
              小说库
            </CardTitle>
            <CardDescription>管理您的小说作品，创建新的故事</CardDescription>
          </CardHeader>
          <CardFooter>
            <Button 
              onClick={() => handleNavigation('/novel-editor')}
              className="w-full bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 button-3d"
            >
              进入小说库
            </Button>
          </CardFooter>
        </Card>

        {/* 知识库卡片 */}
        <Card className="hover:shadow-lg transition-shadow cursor-pointer card-3d">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-5 w-5" />
              知识库
            </CardTitle>
            <CardDescription>管理标签维度知识，辅助AI创作</CardDescription>
          </CardHeader>
          <CardFooter>
            <Button 
              onClick={() => handleNavigation('/knowledge-base')}
              className="w-full bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 button-3d"
            >
              进入知识库
            </Button>
          </CardFooter>
        </Card>

        {/* 大纲库卡片 */}
        <Card className="hover:shadow-lg transition-shadow cursor-pointer card-3d">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileUp className="h-5 w-5" />
              大纲库
            </CardTitle>
            <CardDescription>上传和管理创作大纲规则</CardDescription>
          </CardHeader>
          <CardFooter>
            <Button 
              onClick={() => handleNavigation('/outline-library')}
              className="w-full bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 button-3d"
            >
              进入大纲库
            </Button>
          </CardFooter>
        </Card>

        {/* 设置卡片 */}
        <Card className="hover:shadow-lg transition-shadow cursor-pointer card-3d">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              设置
            </CardTitle>
            <CardDescription>自定义AI提示词和上下文环境</CardDescription>
          </CardHeader>
          <CardFooter>
            <Button 
              onClick={() => handleNavigation('/settings')}
              className="w-full bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 button-3d"
            >
              进入设置
            </Button>
          </CardFooter>
        </Card>

        {/* AI对话卡片 */}
        <Card className="hover:shadow-lg transition-shadow cursor-pointer card-3d">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              AI对话
            </CardTitle>
            <CardDescription>与AI助手进行创作讨论</CardDescription>
          </CardHeader>
          <CardFooter>
            <Button 
              onClick={() => handleNavigation('/chat')}
              className="w-full bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 button-3d"
            >
              开始对话
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
};

export default Index;
