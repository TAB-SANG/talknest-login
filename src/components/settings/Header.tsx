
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
    <header className="flex items-center p-4 border-b">
      <Button 
        variant="ghost" 
        size="icon" 
        onClick={handleGoBack}
        className="mr-2"
      >
        <ChevronLeft className="h-5 w-5" />
      </Button>
      <h1 className="text-xl font-bold text-purple-600">设置库</h1>
    </header>
  );
};

export default Header;
