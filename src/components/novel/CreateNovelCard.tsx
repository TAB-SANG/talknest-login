
import React from 'react';
import { PlusCircle } from 'lucide-react';

interface CreateNovelCardProps {
  onClick: () => void;
}

const CreateNovelCard = ({ onClick }: CreateNovelCardProps) => {
  return (
    <div
      className="bg-purple-50 rounded-lg shadow-sm border border-dashed border-purple-200 p-6 flex flex-col items-center justify-center hover:shadow-md transition-all cursor-pointer card-3d"
      onClick={onClick}
    >
      <PlusCircle className="h-16 w-16 text-purple-400 mb-4" />
      <p className="text-center font-medium text-purple-600">新建小说</p>
    </div>
  );
};

export default CreateNovelCard;
