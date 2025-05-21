
import React from 'react';
import { X } from 'lucide-react';

interface SelectedFileDisplayProps {
  file: File;
  onClear: () => void;
}

const SelectedFileDisplay: React.FC<SelectedFileDisplayProps> = ({ file, onClear }) => {
  return (
    <div className="mt-4 p-3 border rounded-md">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium truncate max-w-[200px]">
          已选择: {file.name}
        </span>
        <button 
          onClick={onClear}
          className="p-1 hover:bg-gray-100 rounded"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

export default SelectedFileDisplay;
