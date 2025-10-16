import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { V2CloudFileManager } from '@/components/cloud/V2CloudFileManager';

const CloudFiles = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background flex flex-col p-6">
      {/* 顶部导航栏 */}
      <div className="flex items-center gap-4 mb-6">
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => navigate('/v2/dashboard')}
          className="hover:bg-primary/10"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-2xl font-bold">云端文件</h1>
      </div>
      
      {/* 内容区域 */}
      <div className="flex-1 max-w-7xl mx-auto w-full">
        <V2CloudFileManager />
      </div>
    </div>
  );
};

export default CloudFiles;
