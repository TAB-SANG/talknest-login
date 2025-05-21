
import React from 'react';
import { LucideIcon } from 'lucide-react';

interface ImportSourceOptionProps {
  icon: LucideIcon;
  title: string;
  description: string;
  onClick: () => void;
  disabled?: boolean;
}

const ImportSourceOption: React.FC<ImportSourceOptionProps> = ({
  icon: Icon,
  title,
  description,
  onClick,
  disabled = false
}) => {
  return (
    <div 
      className={`border rounded-lg p-4 flex flex-col items-center justify-center gap-2 
      ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:bg-accent transition-colors cursor-pointer'}`}
      onClick={disabled ? undefined : onClick}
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
