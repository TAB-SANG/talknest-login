
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { TagDimensionsFile } from '@/types/tagDimensionsFile';
import { TagDimensionsFileService } from '@/services/TagDimensionsFileService';
import CloudUploadButton from '@/components/cloud/CloudUploadButton';
import { FileText, Database } from 'lucide-react';

interface TagsCloudSyncProps {
  knowledgeEntries?: any[];
  onUploadSuccess?: () => void;
}

const TagsCloudSync: React.FC<TagsCloudSyncProps> = ({ 
  knowledgeEntries = [],
  onUploadSuccess 
}) => {
  const [selectedTagFiles, setSelectedTagFiles] = useState<string[]>([]);
  const [selectedKnowledgeEntries, setSelectedKnowledgeEntries] = useState<boolean>(false);

  // 获取标签维度文件
  const tagDimensionsFiles = TagDimensionsFileService.getAllFiles();

  // 处理标签文件选择
  const handleTagFileSelect = (fileId: string, checked: boolean) => {
    if (checked) {
      setSelectedTagFiles([...selectedTagFiles, fileId]);
    } else {
      setSelectedTagFiles(selectedTagFiles.filter(id => id !== fileId));
    }
  };

  // 处理知识库条目选择
  const handleKnowledgeEntriesSelect = (checked: boolean) => {
    setSelectedKnowledgeEntries(checked);
  };

  // 准备上传的数据
  const prepareUploadData = () => {
    const selectedFiles = tagDimensionsFiles.filter(file => 
      selectedTagFiles.includes(file.id)
    );
    
    const selectedEntries = selectedKnowledgeEntries ? knowledgeEntries : [];

    return {
      tagDimensionsFiles: selectedFiles,
      knowledgeEntries: selectedEntries,
      summary: {
        filesCount: selectedFiles.length,
        entriesCount: selectedEntries.length,
        totalTags: selectedFiles.reduce((sum, file) => sum + (file.tags?.length || 0), 0)
      }
    };
  };

  const hasSelectedItems = selectedTagFiles.length > 0 || selectedKnowledgeEntries;

  return (
    <div className="space-y-4">
      <div className="text-sm font-medium text-gray-700 mb-2">选择要上传的内容</div>
      
      {/* 知识库条目选择 */}
      {knowledgeEntries.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm font-medium">
            <Database className="h-4 w-4" />
            <span>知识库条目</span>
          </div>
          <div className="border rounded-md p-3">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="knowledge-entries"
                checked={selectedKnowledgeEntries}
                onCheckedChange={handleKnowledgeEntriesSelect}
              />
              <label 
                htmlFor="knowledge-entries" 
                className="text-sm cursor-pointer flex-1"
              >
                <div className="flex items-center justify-between">
                  <span>知识库所有条目</span>
                  <Badge variant="secondary" className="text-xs">
                    {knowledgeEntries.length} 条
                  </Badge>
                </div>
              </label>
            </div>
          </div>
        </div>
      )}

      {/* 标签维度文件选择 */}
      {tagDimensionsFiles.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm font-medium">
            <FileText className="h-4 w-4" />
            <span>标签维度文件</span>
          </div>
          <ScrollArea className="max-h-32 border rounded-md p-2">
            <div className="space-y-2">
              {tagDimensionsFiles.map(file => (
                <div key={file.id} className="flex items-center space-x-2">
                  <Checkbox
                    id={`file-${file.id}`}
                    checked={selectedTagFiles.includes(file.id)}
                    onCheckedChange={(checked) => 
                      handleTagFileSelect(file.id, checked as boolean)
                    }
                  />
                  <label 
                    htmlFor={`file-${file.id}`} 
                    className="text-sm cursor-pointer flex-1"
                  >
                    <div className="flex items-center justify-between">
                      <span>{file.name}</span>
                      <Badge variant="outline" className="text-xs">
                        {file.tags?.length || 0} 标签
                      </Badge>
                    </div>
                  </label>
                </div>
              ))}
            </div>
          </ScrollArea>
        </div>
      )}

      {/* 上传按钮 */}
      {hasSelectedItems && (
        <CloudUploadButton
          data={prepareUploadData()}
          fileName={`选中的标签库-${new Date().toLocaleDateString()}`}
          fileType="tags"
          fileSubtype="selected"
          onSuccess={onUploadSuccess}
          variant="default"
          className="w-full"
        />
      )}

      {!hasSelectedItems && (tagDimensionsFiles.length === 0 && knowledgeEntries.length === 0) && (
        <div className="text-center py-4 text-muted-foreground">
          暂无可选择的标签内容
        </div>
      )}

      {!hasSelectedItems && (tagDimensionsFiles.length > 0 || knowledgeEntries.length > 0) && (
        <div className="text-center py-2 text-muted-foreground text-sm">
          请选择要上传的内容
        </div>
      )}
    </div>
  );
};

export default TagsCloudSync;
