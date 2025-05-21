
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Table, 
  TableHeader, 
  TableRow, 
  TableHead, 
  TableBody, 
  TableCell 
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Upload, FileText, Loader2, Save } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useOutlineOperations } from '@/hooks/useOutlineOperations';
import { useAuth } from '@/hooks/useAuth';

const OutlineLibrary = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const {
    rules,
    fileName,
    loading,
    saveLoading,
    fileInputRef,
    handleFileUpload,
    handleUploadClick,
    handleGenerateOutline,
    saveRulesToContext
  } = useOutlineOperations();

  const handleBackToDashboard = () => {
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-background flex flex-col p-6">
      {/* 顶部导航栏 */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={handleBackToDashboard}
            className="hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-colors button-3d"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-2xl font-bold purple-gradient-text">大纲库</h1>
        </div>
        
        <div className="flex items-center space-x-3">
          <Button 
            onClick={handleUploadClick} 
            variant="outline"
            className="gap-2 button-3d"
          >
            <Upload className="h-4 w-4" />
            上传规则文件
          </Button>
          
          <Input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept=".json"
            onChange={handleFileUpload}
          />
          
          {user && rules.length > 0 && (
            <Button 
              onClick={saveRulesToContext}
              variant="outline"
              className="gap-2 button-3d"
              disabled={saveLoading}
            >
              {saveLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Save className="mr-2 h-4 w-4" />
              )}
              保存到设置
            </Button>
          )}
          
          <Button 
            onClick={handleGenerateOutline}
            className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 shadow-md hover:shadow-lg transition-all button-3d"
            disabled={rules.length === 0 || loading}
          >
            {loading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <FileText className="mr-2 h-4 w-4" />
            )}
            生成大纲
          </Button>
        </div>
      </div>
      
      {/* 内容区域 */}
      <Card className="flex-1 card-3d">
        <CardHeader>
          <CardTitle className="text-xl">大纲规则</CardTitle>
          <CardDescription>
            {fileName 
              ? `当前文件: ${fileName} (${rules.length}条规则)` 
              : '请上传JSON格式的大纲规则文件'
            }
          </CardDescription>
        </CardHeader>
        <CardContent>
          {rules.length > 0 ? (
            <ScrollArea className="h-[calc(100vh-250px)]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[250px]">规则名称</TableHead>
                    <TableHead>参数</TableHead>
                    <TableHead className="w-[450px]">说明</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rules.map((rule, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium">{rule.rule_name}</TableCell>
                      <TableCell>{rule.parameters.join(', ')}</TableCell>
                      <TableCell>{rule.explanation}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ScrollArea>
          ) : (
            <div className="flex flex-col items-center justify-center h-[400px] text-center p-6">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mb-4">
                <FileText className="h-8 w-8 text-purple-500" />
              </div>
              <h3 className="text-xl font-semibold mb-2 purple-gradient-text">没有大纲规则</h3>
              <p className="text-muted-foreground max-w-md mb-6">
                上传JSON格式的大纲规则文件，或者使用AI功能生成新的大纲
              </p>
              <Button 
                onClick={handleUploadClick}
                variant="outline" 
                className="gap-2 button-3d"
              >
                <Upload className="h-4 w-4" />
                上传规则文件
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default OutlineLibrary;
