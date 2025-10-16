
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ChevronLeft } from 'lucide-react';

const Header = () => {
  const navigate = useNavigate();

  const handleGoBack = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    navigate('/');
  };

  return (
    <header className="flex items-center p-4 border-b bg-gradient-to-r from-white to-purple-50/30">
      <Button 
        variant="ghost" 
        size="icon" 
        onClick={handleGoBack}
        className="mr-2 hover:bg-purple-100 transition-colors button-3d"
      >
        <ChevronLeft className="h-5 w-5" />
      </Button>
      <h1 className="text-xl font-bold purple-gradient-text">
        设置库
        <div className="h-1 w-12 bg-gradient-to-r from-purple-400 to-purple-600 rounded-full mt-1"></div>
      </h1>
    </header>
  );
};

export default Header;
