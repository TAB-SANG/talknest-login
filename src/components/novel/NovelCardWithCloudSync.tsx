
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Novel } from '@/types/novel';
import NovelOperations from './NovelOperations';
import NovelStats from './NovelStats';

interface NovelCardWithCloudSyncProps {
  novel: Novel;
  onEdit: () => void;
  onDelete: () => void;
  onView: () => void;
}

const NovelCardWithCloudSync = ({ novel, onEdit, onDelete, onView }: NovelCardWithCloudSyncProps) => {
  return (
    <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={onView}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <CardTitle className="text-lg truncate">{novel.title}</CardTitle>
            <CardDescription className="mt-1 text-sm">
              {novel.description || '暂无描述'}
            </CardDescription>
          </div>
          <NovelOperations
            novel={novel}
            onEdit={onEdit}
            onDelete={onDelete}
            onView={onView}
          />
        </div>
      </CardHeader>
      
      <CardContent className="pt-0">
        <NovelStats novel={novel} />
      </CardContent>
    </Card>
  );
};

export default NovelCardWithCloudSync;
