import React from 'react';
import { Button } from '@/components/ui/button';
import { RefreshCw, LogIn } from 'lucide-react';

interface SimpleOutlineHeaderProps {
  title: string;
  isUserLoggedIn: boolean;
}

const SimpleOutlineHeader = ({
  title,
  isUserLoggedIn
}: SimpleOutlineHeaderProps) => {
  return (
    <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
      <div className="max-w-screen-xl mx-auto p-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {title}
          </h1>
          
          <div className="flex items-center space-x-2">
            {/* 简化版本，暂时移除云端功能 */}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SimpleOutlineHeader;
