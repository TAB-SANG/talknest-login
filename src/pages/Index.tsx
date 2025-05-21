
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import NovelList from '@/components/novel/NovelList';
import CreateNovelCard from '@/components/novel/CreateNovelCard';
import CreateNovelDialog from '@/components/novel/CreateNovelDialog';
import NovelSearch from '@/components/novel/NovelSearch';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { BookText, Database, BookOpen, Layers, Settings, LogOut, LogIn } from 'lucide-react';
import { CharacterUsageDisplay } from '@/components/CharacterUsageDisplay';

export default function Index() {
  const { user, logout } = useAuth();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState('');
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await logout();
    navigate('/login');
  };

  const handleLogin = () => {
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* 导航栏 */}
      <nav className="border-b">
        <div className="container mx-auto px-4 py-3 flex justify-between items-center">
          <div className="flex items-center space-x-6">
            <Link to="/" className="text-lg font-bold flex items-center">
              <BookText className="h-6 w-6 mr-2" />
              写作助手
            </Link>
            {user && (
              <>
                <Link to="/knowledge-base" className="text-sm flex items-center hover:text-primary">
                  <Database className="h-4 w-4 mr-1" />
                  知识库
                </Link>
                <Link to="/outline-library" className="text-sm flex items-center hover:text-primary">
                  <Layers className="h-4 w-4 mr-1" />
                  大纲库
                </Link>
              </>
            )}
          </div>

          <div className="flex items-center space-x-4">
            {user ? (
              <>
                <CharacterUsageDisplay />
                <div className="flex items-center space-x-2">
                  <Link to="/profile" className="flex items-center hover:text-primary">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={user.avatarUrl} />
                      <AvatarFallback>
                        {user.displayName?.substring(0, 2) || 'U'}
                      </AvatarFallback>
                    </Avatar>
                  </Link>
                  <Link to="/settings" className="text-muted-foreground hover:text-foreground">
                    <Settings className="h-5 w-5" />
                  </Link>
                  <Button variant="ghost" size="icon" onClick={handleSignOut} title="登出">
                    <LogOut className="h-5 w-5" />
                  </Button>
                </div>
              </>
            ) : (
              <Button variant="outline" onClick={handleLogin}>
                <LogIn className="h-4 w-4 mr-2" />
                登录
              </Button>
            )}
          </div>
        </div>
      </nav>

      {/* 主要内容区域 */}
      <div className="container mx-auto p-4">
        {user ? (
          <>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
              <h1 className="text-2xl font-bold mb-4 md:mb-0">我的小说</h1>
              <NovelSearch onChange={setSearchQuery} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <CreateNovelCard onClick={() => setIsCreateDialogOpen(true)} />
              <NovelList 
                novels={[]} 
                searchQuery={searchQuery} 
                onNovelClick={() => {}} 
                onCreateClick={() => setIsCreateDialogOpen(true)}
              />
            </div>

            <CreateNovelDialog 
              isOpen={isCreateDialogOpen} 
              onOpenChange={setIsCreateDialogOpen} 
              onCreateNovel={() => {}}
            />
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-20">
            <BookOpen className="h-24 w-24 text-muted-foreground mb-6" />
            <h1 className="text-3xl font-bold mb-4">小说创作助手</h1>
            <p className="text-center text-muted-foreground max-w-md mb-8">
              AI驱动的小说创作工具，帮助您生成标签维度、创建引人入胜的情节，并智能总结您的作品。立即开始您的创作之旅！
            </p>
            <Button size="lg" onClick={handleLogin}>
              <LogIn className="h-5 w-5 mr-2" />
              登录即可开始
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
