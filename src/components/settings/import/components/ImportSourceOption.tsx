
import React from 'react';
import { LucideIcon } from 'lucide-react';

interface ImportSourceOptionProps {
  icon: LucideIcon;
  title: string;
  description: string;
  onClick: () => void;
}

const ImportSourceOption: React.FC<ImportSourceOptionProps> = ({ 
  icon: Icon, 
  title, 
  description, 
  onClick 
}) => {
  return (
    <div 
      className="border rounded-lg p-4 flex flex-col items-center justify-center gap-2 hover:bg-accent transition-colors cursor-pointer"
      onClick={onClick}
      role="button"
      tabIndex={0}
      aria-label={`选择${title}`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      }}
    >
      <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
        <Icon className="h-6 w-6 text-primary" />
      </div>
      <h3 className="font-medium">{title}</h3>
      <p className="text-xs text-center text-muted-foreground">
        {description}
      </p>
    </div>
  );
};

export default ImportSourceOption;
