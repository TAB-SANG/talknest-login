
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { HelpCircle } from 'lucide-react';
import { UserGuideDialog } from './UserGuideDialog';

export const UserGuideButton = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button
        onClick={() => setIsOpen(true)}
        variant="default"
        size="sm"
        className="fixed top-4 left-4 z-50 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-200 animate-pulse"
      >
        <HelpCircle className="h-4 w-4 mr-2" />
        使用说明
      </Button>
      
      <UserGuideDialog 
        open={isOpen} 
        onOpenChange={setIsOpen} 
      />
    </>
  );
};
