import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BookOpen, Layers, LogOut } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

const SystemSelect = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleSelectSystemV1 = () => {
    navigate('/system-v1');
  };

  const handleSelectSystemV2 = () => {
    navigate('/system-v2');
  };

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('退出登录成功');
      navigate('/login');
    } catch (error) {
      console.error('退出登录失败:', error);
      toast.error('退出登录失败');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background flex items-center justify-center p-4">
      <div className="w-full max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-4">选择写作系统</h1>
          <p className="text-muted-foreground text-lg">请选择您要使用的小说写作系统版本</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-8">
          {/* 系统一 */}
          <Card className="relative group hover:shadow-lg transition-all duration-300 cursor-pointer border-2 hover:border-primary/50">
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 p-3 bg-primary/10 rounded-full w-fit">
                <BookOpen className="w-8 h-8 text-primary" />
              </div>
              <CardTitle className="text-2xl mb-2">写作系统 V1</CardTitle>
              <CardDescription className="text-base">
                经典版本，功能完整的小说写作平台
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 mb-6 text-sm text-muted-foreground">
                <p>• 完整的小说管理功能</p>
                <p>• AI 对话写作助手</p>
                <p>• 大纲和章纲管理</p>
                <p>• 知识库和设置管理</p>
                <p>• 云端同步功能</p>
              </div>
              <Button 
                onClick={handleSelectSystemV1} 
                className="w-full"
                size="lg"
              >
                进入系统 V1
              </Button>
            </CardContent>
          </Card>

          {/* 系统二 */}
          <Card className="relative group hover:shadow-lg transition-all duration-300 cursor-pointer border-2 hover:border-secondary/50">
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 p-3 bg-secondary/10 rounded-full w-fit">
                <Layers className="w-8 h-8 text-secondary" />
              </div>
              <CardTitle className="text-2xl mb-2">写作系统 V2</CardTitle>
              <CardDescription className="text-base">
                全新设计，专注于资料库管理的写作平台
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 mb-6 text-sm text-muted-foreground">
                <p>• 七大专业资料库</p>
                <p>• AI 智能生成各类素材</p>
                <p>• 作家助手式的写作体验</p>
                <p>• 专业的拆书和仿写功能</p>
                <p>• 全新的界面设计</p>
              </div>
              <Button 
                onClick={handleSelectSystemV2} 
                className="w-full"
                variant="secondary"
                size="lg"
              >
                进入系统 V2
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* 退出登录 */}
        <div className="text-center">
          <Button 
            onClick={handleLogout}
            variant="outline"
            size="sm"
            className="gap-2"
          >
            <LogOut className="w-4 h-4" />
            退出登录
          </Button>
        </div>
      </div>
    </div>
  );
};

export default SystemSelect;