
import React from 'react';
import { Novel } from '@/types/novel';
import { Button } from '@/components/ui/button';
import { Edit, Trash2, Eye, Cloud } from 'lucide-react';
import CloudUploadButton from '@/components/cloud/CloudUploadButton';
import { useAuth } from '@/hooks/useAuth';

interface NovelOperationsProps {
  novel: Novel;
  onEdit: () => void;
  onDelete: () => void;
  onView: () => void;
}

const NovelOperations: React.FC<NovelOperationsProps> = ({
  novel,
  onEdit,
  onDelete,
  onView
}) => {
  const { user } = useAuth();

  return (
    <div className="flex items-center space-x-1" onClick={(e) => e.stopPropagation()}>
      <Button variant="ghost" size="icon" onClick={onView} title="查看详情">
        <Eye className="h-4 w-4" />
      </Button>
      <Button variant="ghost" size="icon" onClick={onEdit} title="编辑标题">
        <Edit className="h-4 w-4" />
      </Button>
      {user && (
        <CloudUploadButton
          data={novel}
          fileName={novel.title}
          fileType="novel"
          fileSubtype="complete"
          variant="ghost"
          size="icon"
          className="h-10 w-10"
        >
          <Cloud className="h-4 w-4" />
        </CloudUploadButton>
      )}
      <Button variant="ghost" size="icon" onClick={onDelete} title="删除小说">
        <Trash2 className="h-4 w-4" />
      </Button>
    </div>
  );
};

export default NovelOperations;
