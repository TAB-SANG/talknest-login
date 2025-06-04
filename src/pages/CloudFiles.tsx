
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  ArrowLeft,
  Cloud
} from 'lucide-react';
import CloudFileManager from '@/components/cloud/CloudFileManager';

const CloudFiles = () => {
  const navigate = useNavigate();

  const handleCloudFileUpdate = () => {
    console.log('云端文件已更新');
  };

  return (
    <div className="min-h-screen bg-background flex flex-col p-6">
      {/* 顶部导航栏 */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => navigate('/dashboard')}
            className="hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-colors button-3d"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-2xl font-bold purple-gradient-text">云端文件</h1>
        </div>
      </div>
      
      {/* 内容区域 */}
      <div className="flex-1">
        <CloudFileManager onUpdate={handleCloudFileUpdate} />
      </div>
    </div>
  );
};

export default CloudFiles;
