
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import CloudUploadButton from '@/components/cloud/CloudUploadButton';
import { Novel } from '@/types/novel';

interface NovelCloudSyncProps {
  novel: Novel;
  onUploadSuccess?: () => void;
}

const NovelCloudSync: React.FC<NovelCloudSyncProps> = ({ novel, onUploadSuccess }) => {
  // 准备小说数据用于上传
  const prepareNovelData = () => {
    return {
      id: novel.id,
      title: novel.title,
      description: novel.description,
      summary: novel.summary,
      tags: novel.tags,
      chapters: novel.chapters,
      createdAt: novel.createdAt,
      updatedAt: novel.updatedAt
    };
  };

  // 准备章节数据
  const prepareChapterData = (chapterIndex: number) => {
    const chapter = novel.chapters[chapterIndex];
    return {
      novelId: novel.id,
      novelTitle: novel.title,
      chapter: chapter,
      chapterIndex: chapterIndex
    };
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">云端同步</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* 上传整个小说 */}
        <CloudUploadButton
          data={prepareNovelData()}
          fileName={`小说-${novel.title}`}
          fileType="novel"
          fileSubtype="complete"
          onSuccess={onUploadSuccess}
          className="w-full"
        />
        
        {/* 上传摘要 */}
        {novel.summary && (
          <CloudUploadButton
            data={{ summary: novel.summary, novelTitle: novel.title }}
            fileName={`${novel.title}-摘要`}
            fileType="novel"
            fileSubtype="summary"
            onSuccess={onUploadSuccess}
            variant="ghost"
            className="w-full"
          />
        )}
        
        {/* 上传各个章节 */}
        {novel.chapters.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground">章节上传：</p>
            {novel.chapters.map((chapter, index) => (
              <CloudUploadButton
                key={chapter.id}
                data={prepareChapterData(index)}
                fileName={`${novel.title}-${chapter.title}`}
                fileType="novel"
                fileSubtype="chapter"
                onSuccess={onUploadSuccess}
                variant="ghost"
                size="sm"
                className="w-full justify-start text-xs"
              />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default NovelCloudSync;
