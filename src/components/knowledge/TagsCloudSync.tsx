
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
  // 准备知识库条目数据
  const prepareKnowledgeData = () => {
    return {
      entries: knowledgeEntries,
      totalEntries: knowledgeEntries.length
    };
  };

  // 准备标签维度数据
  const prepareTagDimensionsData = () => {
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

  // 准备完整标签库数据
  const prepareAllTagsData = () => {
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

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">标签库云端同步</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* 上传完整标签库 */}
        <CloudUploadButton
          data={prepareAllTagsData()}
          fileName={`标签库-${new Date().toLocaleDateString()}`}
          fileType="tags"
          fileSubtype="complete"
          onSuccess={onUploadSuccess}
          className="w-full"
        />
        
        {/* 上传知识库条目 */}
        {knowledgeEntries.length > 0 && (
          <CloudUploadButton
            data={prepareKnowledgeData()}
            fileName={`知识库条目-${new Date().toLocaleDateString()}`}
            fileType="tags"
            fileSubtype="knowledge"
            onSuccess={onUploadSuccess}
            variant="ghost"
            className="w-full"
          />
        )}
        
        {/* 上传标签维度 */}
        {tagDimensions.length > 0 && (
          <CloudUploadButton
            data={prepareTagDimensionsData()}
            fileName={`标签维度-${new Date().toLocaleDateString()}`}
            fileType="tags"
            fileSubtype="dimensions"
            onSuccess={onUploadSuccess}
            variant="ghost"
            className="w-full"
          />
        )}
        
        {/* 上传生成的标签 */}
        {generatedTags.length > 0 && (
          <CloudUploadButton
            data={prepareGeneratedTagsData()}
            fileName={`生成的标签-${new Date().toLocaleDateString()}`}
            fileType="tags"
            fileSubtype="generated"
            onSuccess={onUploadSuccess}
            variant="ghost"
            className="w-full"
          />
        )}
      </CardContent>
    </Card>
  );
};

export default TagsCloudSync;
