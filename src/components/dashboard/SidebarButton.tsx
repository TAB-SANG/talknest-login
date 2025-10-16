
import React from 'react';
import { Button } from '@/components/ui/button';

interface SidebarButtonProps {
  icon: React.ReactNode;
  text: string;
  onClick: () => void;
  active?: boolean;
}

const SidebarButton = ({ icon, text, onClick, active = false }: SidebarButtonProps) => {
  return (
    <Button 
      variant="ghost" 
      className={`w-full justify-start hover:bg-purple-50 dark:hover:bg-purple-900/20 group transition-all button-3d ${
        active ? 'bg-gradient-to-r from-purple-100 to-purple-50 text-purple-700 dark:from-purple-800/30 dark:to-purple-900/20 dark:text-purple-200' : ''
      }`}
      onClick={onClick}
    >
      {icon}
      <span>{text}</span>
    </Button>
  );
};

export default SidebarButton;
