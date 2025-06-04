
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import CloudUploadButton from '@/components/cloud/CloudUploadButton';
import { OutlineRule } from '@/types/outline';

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
      </CardContent>
    </Card>
  );
};

export default OutlineCloudSync;
