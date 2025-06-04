
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import CloudUploadButton from '@/components/cloud/CloudUploadButton';

interface TagsCloudSyncProps {
  knowledgeEntries?: any[];
  tagDimensions?: any[];
  generatedTags?: any[];
  onUploadSuccess?: () => void;
}

const TagsCloudSync: React.FC<TagsCloudSyncProps> = ({ 
  knowledgeEntries = [],
  tagDimensions = [],
  generatedTags = [],
  onUploadSuccess 
}) => {
  // 准备完整标签库数据
  const prepareCompleteTagsData = () => {
    return {
      knowledgeEntries,
      tagDimensions,
      generatedTags,
      summary: {
        entriesCount: knowledgeEntries.length,
        dimensionsCount: tagDimensions.length,
        generatedTagsCount: generatedTags.length
      }
    };
  };

  // 准备总标签文件数据
  const prepareTotalTagsData = () => {
    return {
      dimensions: tagDimensions,
      totalDimensions: tagDimensions.length
    };
  };

  // 准备生成的标签数据
  const prepareGeneratedTagsData = () => {
    return {
      tags: generatedTags,
      totalTags: generatedTags.length
    };
  };

  return (
    <div className="space-y-3">
      <div className="text-sm font-medium text-gray-700 mb-2">选择上传内容</div>
      
      {/* 上传完整标签库 */}
      <CloudUploadButton
        data={prepareCompleteTagsData()}
        fileName={`完整标签库-${new Date().toLocaleDateString()}`}
        fileType="tags"
        fileSubtype="complete"
        onSuccess={onUploadSuccess}
        variant="default"
        className="w-full"
      />
      
      {/* 上传总标签文件 */}
      {tagDimensions.length > 0 && (
        <CloudUploadButton
          data={prepareTotalTagsData()}
          fileName={`总标签文件-${new Date().toLocaleDateString()}`}
          fileType="tags"
          fileSubtype="dimensions"
          onSuccess={onUploadSuccess}
          variant="outline"
          className="w-full"
        />
      )}
      
      {/* 上传生成的标签文件 */}
      {generatedTags.length > 0 && (
        <CloudUploadButton
          data={prepareGeneratedTagsData()}
          fileName={`生成的标签-${new Date().toLocaleDateString()}`}
          fileType="tags"
          fileSubtype="generated"
          onSuccess={onUploadSuccess}
          variant="outline"
          className="w-full"
        />
      )}
    </div>
  );
};

export default TagsCloudSync;
