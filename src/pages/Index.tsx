import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { SparklesIcon, Lightbulb, BookText, MessageSquare } from 'lucide-react';
import LibraryStatusChecker from '@/components/debug/LibraryStatusChecker';

const Index = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-gray-900">
            AI 写作平台
          </h1>
        </div>
      </header>
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white shadow overflow-hidden sm:rounded-lg mb-12">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg font-medium leading-6 text-gray-900">
              开始你的创作之旅
            </h3>
            <p className="mt-1 max-w-2xl text-sm text-gray-500">
              选择一个你感兴趣的工具开始创作吧！
            </p>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Link to="/novel-editor" className="flex items-center space-x-3 bg-gray-50 hover:bg-gray-100 rounded-md p-4 transition-colors">
                <BookText className="h-6 w-6 text-blue-500" />
                <span className="text-gray-700 font-medium">小说库</span>
              </Link>
              <Link to="/knowledge-base" className="flex items-center space-x-3 bg-gray-50 hover:bg-gray-100 rounded-md p-4 transition-colors">
                <Lightbulb className="h-6 w-6 text-green-500" />
                <span className="text-gray-700 font-medium">知识库</span>
              </Link>
              <Link to="/outline-library" className="flex items-center space-x-3 bg-gray-50 hover:bg-gray-100 rounded-md p-4 transition-colors">
                <SparklesIcon className="h-6 w-6 text-yellow-500" />
                <span className="text-gray-700 font-medium">大纲库</span>
              </Link>
              <Link to="/polish-chat" className="flex items-center space-x-3 bg-gray-50 hover:bg-gray-100 rounded-md p-4 transition-colors">
                <MessageSquare className="h-6 w-6 text-purple-500" />
                <span className="text-gray-700 font-medium">润色聊天</span>
              </Link>
            </div>
          </div>
        </div>
        
        {/* 添加库状态检查 */}
        <div className="mb-12">
          <LibraryStatusChecker />
        </div>
        
        <div className="bg-white shadow overflow-hidden sm:rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg font-medium leading-6 text-gray-900">
              平台特色
            </h3>
            <p className="mt-1 max-w-2xl text-sm text-gray-500">
              我们的平台提供以下特色功能，帮助你更好地进行创作：
            </p>
            <ul className="mt-5 list-disc pl-5 text-gray-700">
              <li>AI 辅助创作，提供灵感和建议</li>
              <li>多样化的创作工具，满足不同需求</li>
              <li>云端存储，随时随地访问你的作品</li>
              <li>友好的用户界面，简单易用</li>
            </ul>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Index;
