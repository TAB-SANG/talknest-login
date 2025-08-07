
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import CloudUploadButton from '@/components/cloud/CloudUploadButton';
import { OutlineRule } from '@/types/outline';
import { ChapterOutlineFile } from '@/types/outline';
import { useChapterOutlineOperations } from '@/hooks/outline/useChapterOutlineOperations';

interface OutlineCloudSyncProps {
  rules: OutlineRule[];
  fileName?: string;
  generatedOutline?: string;
  onUploadSuccess?: () => void;
}

const OutlineCloudSync: React.FC<OutlineCloudSyncProps> = ({ 
  rules, 
  fileName,
  generatedOutline,
  onUploadSuccess 
}) => {
  const { files: chapterOutlineFiles } = useChapterOutlineOperations();
  // 准备规则数据
  const prepareRulesData = () => {
    return {
      rules: rules,
      fileName: fileName || '大纲规则',
      totalRules: rules.length
    };
  };

  // 准备生成的大纲数据
  const prepareGeneratedOutlineData = () => {
    return {
      outline: generatedOutline,
      basedOnRules: rules.length,
      fileName: fileName || '生成的大纲'
    };
  };

  // 准备章纲文件数据
  const prepareChapterOutlineData = (file: ChapterOutlineFile) => {
    return {
      id: file.id,
      name: file.name,
      sourceOutlineId: file.sourceOutlineId,
      sourceOutlineName: file.sourceOutlineName,
      chapters: file.chapters,
      totalChapters: file.totalChapters,
      currentBatch: file.currentBatch,
      textContent: file.textContent,
      createdAt: file.createdAt,
      updatedAt: file.updatedAt
    };
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">大纲云端同步</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* 上传规则文件 */}
        {rules.length > 0 && (
          <CloudUploadButton
            data={prepareRulesData()}
            fileName={fileName ? `${fileName}-规则` : `大纲规则-${new Date().toLocaleDateString()}`}
            fileType="outline"
            fileSubtype="rules"
            onSuccess={onUploadSuccess}
            className="w-full"
          />
        )}
        
        {/* 上传生成的大纲 */}
        {generatedOutline && (
          <CloudUploadButton
            data={prepareGeneratedOutlineData()}
            fileName={fileName ? `${fileName}-生成大纲` : `生成的大纲-${new Date().toLocaleDateString()}`}
            fileType="outline"
            fileSubtype="generated"
            onSuccess={onUploadSuccess}
            variant="ghost"
            className="w-full"
          />
        )}

        {/* 上传章纲文件 */}
        {chapterOutlineFiles.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">章纲文件</p>
            {chapterOutlineFiles.map((file) => (
              <CloudUploadButton
                key={file.id}
                data={prepareChapterOutlineData(file)}
                fileName={file.name}
                fileType="chapter_outline"
                onSuccess={onUploadSuccess}
                variant="outline"
                className="w-full justify-start"
              >
                📋 {file.name} ({file.chapters.length}章)
              </CloudUploadButton>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default OutlineCloudSync;
