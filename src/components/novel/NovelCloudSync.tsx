
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import CloudUploadButton from '@/components/cloud/CloudUploadButton';
import { Novel } from '@/types/novel';
import { FileText, BookOpen, FileCheck } from 'lucide-react';

interface NovelCloudSyncProps {
  novel: Novel;
  onUploadSuccess?: () => void;
}

const NovelCloudSync: React.FC<NovelCloudSyncProps> = ({ novel, onUploadSuccess }) => {
  const [selectedOption, setSelectedOption] = useState<'complete' | 'summary' | 'chapter' | null>(null);
  const [selectedChapterIndex, setSelectedChapterIndex] = useState<number>(0);

  // 准备完整小说数据 - 确保不包含大纲相关字段
  const prepareCompleteNovelData = () => {
    const cleanNovel = {
      id: novel.id,
      title: novel.title,
      description: novel.description,
      summary: novel.summary,
      tags: novel.tags,
      chapters: novel.chapters,
      createdAt: novel.createdAt,
      updatedAt: novel.updatedAt
    };
    
    console.log('准备上传完整小说数据:', cleanNovel.title);
    return cleanNovel;
  };

  // 准备摘要数据
  const prepareSummaryData = () => {
    const summaryData = {
      novelId: novel.id,
      novelTitle: novel.title,
      summary: novel.summary,
      chapterCount: novel.chapters.length
    };
    
    console.log('准备上传摘要数据:', summaryData.novelTitle);
    return summaryData;
  };

  // 准备章节数据
  const prepareChapterData = (chapterIndex: number) => {
    const chapter = novel.chapters[chapterIndex];
    const chapterData = {
      novelId: novel.id,
      novelTitle: novel.title,
      chapter: chapter,
      chapterIndex: chapterIndex
    };
    
    console.log('准备上传章节数据:', `${chapterData.novelTitle} - ${chapter.title}`);
    return chapterData;
  };

  const handleOptionSelect = (option: 'complete' | 'summary' | 'chapter') => {
    setSelectedOption(option);
  };

  const handleUploadSuccess = () => {
    console.log('小说数据上传成功');
    setSelectedOption(null);
    if (onUploadSuccess) {
      onUploadSuccess();
    }
  };

  return (
    <div className="space-y-3">
      <div className="text-sm font-medium text-gray-700 dark:text-gray-300">
        选择上传内容：
      </div>
      
      {/* 选项按钮 */}
      <div className="flex flex-wrap gap-2">
        <Button
          variant={selectedOption === 'complete' ? 'default' : 'outline'}
          size="sm"
          onClick={() => handleOptionSelect('complete')}
          className="flex items-center gap-2"
        >
          <BookOpen className="h-4 w-4" />
          完整小说
        </Button>
        
        {novel.summary && (
          <Button
            variant={selectedOption === 'summary' ? 'default' : 'outline'}
            size="sm"
            onClick={() => handleOptionSelect('summary')}
            className="flex items-center gap-2"
          >
            <FileCheck className="h-4 w-4" />
            摘要
          </Button>
        )}
        
        {novel.chapters.length > 0 && (
          <Button
            variant={selectedOption === 'chapter' ? 'default' : 'outline'}
            size="sm"
            onClick={() => handleOptionSelect('chapter')}
            className="flex items-center gap-2"
          >
            <FileText className="h-4 w-4" />
            单个章节
          </Button>
        )}
      </div>

      {/* 上传区域 */}
      {selectedOption && (
        <div className="border rounded-lg p-3 bg-gray-50 dark:bg-gray-800">
          {selectedOption === 'complete' && (
            <div className="space-y-2">
              <div className="text-sm text-gray-600 dark:text-gray-400">
                上传完整小说《{novel.title}》（{novel.chapters.length} 章节）
              </div>
              <CloudUploadButton
                data={prepareCompleteNovelData()}
                fileName={`小说-${novel.title}`}
                fileType="novel"
                fileSubtype="complete"
                onSuccess={handleUploadSuccess}
                className="w-full"
              />
            </div>
          )}

          {selectedOption === 'summary' && novel.summary && (
            <div className="space-y-2">
              <div className="text-sm text-gray-600 dark:text-gray-400">
                上传《{novel.title}》的摘要
              </div>
              <CloudUploadButton
                data={prepareSummaryData()}
                fileName={`${novel.title}-摘要`}
                fileType="novel"
                fileSubtype="summary"
                onSuccess={handleUploadSuccess}
                className="w-full"
              />
            </div>
          )}

          {selectedOption === 'chapter' && novel.chapters.length > 0 && (
            <div className="space-y-3">
              <div className="text-sm text-gray-600 dark:text-gray-400">
                选择要上传的章节：
              </div>
              <div className="max-h-32 overflow-y-auto space-y-1">
                {novel.chapters.map((chapter, index) => (
                  <div key={chapter.id} className="flex items-center justify-between p-2 border rounded hover:bg-gray-100 dark:hover:bg-gray-700">
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate">
                        第{index + 1}章: {chapter.title}
                      </div>
                      <div className="text-xs text-gray-500">
                        {chapter.content ? `${chapter.content.length} 字` : '无内容'}
                      </div>
                    </div>
                    <CloudUploadButton
                      data={prepareChapterData(index)}
                      fileName={`${novel.title}-第${index + 1}章-${chapter.title}`}
                      fileType="novel"
                      fileSubtype="chapter"
                      onSuccess={handleUploadSuccess}
                      size="sm"
                      variant="ghost"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default NovelCloudSync;
