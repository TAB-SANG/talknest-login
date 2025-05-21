
import React, { useState, useEffect } from 'react';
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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  ArrowLeft, 
  Upload, 
  FileText, 
  Loader2, 
  Save,
  Check,
  Database,
  Download
} from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useOutlineOperations } from '@/hooks/useOutlineOperations';
import { useAuth } from '@/hooks/useAuth';
import { OutlineRule } from '@/types/outline';
import DeletableTag from '@/components/knowledge/DeletableTag';

const OutlineLibrary = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [selectedNovelForSave, setSelectedNovelForSave] = useState<string>('');
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const [exportFileName, setExportFileName] = useState('outline-rules.json');
  const {
    rules,
    fileName,
    loading,
    saveLoading,
    savedOutlines,
    selectedNovelId,
    selectedRules,
    isGenerating,
    isRuleSelectOpen,
    fileInputRef,
    handleFileUpload,
    handleUploadClick,
    handleGenerateOutline,
    loadOutlineRules,
    saveRulesToNovel,
    saveRulesToContext,
    toggleRuleSelection,
    startOutlineGeneration,
    cancelRuleSelection
  } = useOutlineOperations();

  const handleBackToDashboard = () => {
    navigate('/dashboard');
  };

  const handleOpenSaveDialog = () => {
    if (savedOutlines.length === 0) {
      // 如果没有小说，直接保存到设置
      saveRulesToContext();
      return;
    }
    setSaveDialogOpen(true);
  };

  const handleSaveToNovel = () => {
    if (selectedNovelForSave) {
      saveRulesToNovel(selectedNovelForSave);
      setSaveDialogOpen(false);
    }
  };

  const handleExportRules = () => {
    if (rules.length === 0) {
      toast.error('没有可导出的大纲规则');
      return;
    }
    
    const dataStr = JSON.stringify(rules, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const a = document.createElement('a');
    a.setAttribute('href', dataUri);
    a.setAttribute('download', exportFileName);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    
    setExportDialogOpen(false);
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
          {savedOutlines.length > 0 && (
            <Select onValueChange={(value) => loadOutlineRules(value)} value={selectedNovelId || ''}>
              <SelectTrigger className="w-[180px] button-3d">
                <SelectValue placeholder="选择已保存大纲" />
              </SelectTrigger>
              <SelectContent>
                {savedOutlines.map((outline) => (
                  <SelectItem key={outline.id} value={outline.id}>
                    {outline.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          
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
          
          {rules.length > 0 && (
            <Button 
              onClick={() => setExportDialogOpen(true)}
              variant="outline"
              className="gap-2 button-3d"
            >
              <Download className="h-4 w-4" />
              导出规则
            </Button>
          )}
          
          {user && rules.length > 0 && (
            <Button 
              onClick={handleOpenSaveDialog}
              variant="outline"
              className="gap-2 button-3d"
              disabled={saveLoading}
            >
              {saveLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Save className="mr-2 h-4 w-4" />
              )}
              保存规则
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
              : selectedNovelId
                ? `已加载小说大纲 (${rules.length}条规则)`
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
                      <TableCell>
                        <div className="flex flex-wrap gap-2">
                          {rule.parameters.map((param, i) => (
                            <span key={i} className="inline-block px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-md text-xs">
                              {param}
                            </span>
                          ))}
                        </div>
                      </TableCell>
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
              <div className="flex gap-4">
                <Button 
                  onClick={handleUploadClick}
                  variant="outline" 
                  className="gap-2 button-3d"
                >
                  <Upload className="h-4 w-4" />
                  上传规则文件
                </Button>
                {savedOutlines.length > 0 && (
                  <Button 
                    variant="outline" 
                    className="gap-2 button-3d"
                    onClick={() => {
                      if (savedOutlines.length > 0) {
                        loadOutlineRules(savedOutlines[0].id);
                      }
                    }}
                  >
                    <Database className="h-4 w-4" />
                    加载已保存大纲
                  </Button>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 保存大纲对话框 */}
      <Dialog open={saveDialogOpen} onOpenChange={setSaveDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>保存大纲规则</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Select 
                onValueChange={setSelectedNovelForSave}
                value={selectedNovelForSave}
              >
                <SelectTrigger className="col-span-4">
                  <SelectValue placeholder="选择要保存到的小说" />
                </SelectTrigger>
                <SelectContent>
                  {savedOutlines.map((outline) => (
                    <SelectItem key={outline.id} value={outline.id}>
                      {outline.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => saveRulesToContext()}>
              保存到设置
            </Button>
            <Button onClick={handleSaveToNovel} disabled={!selectedNovelForSave}>
              保存到小说
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 导出对话框 */}
      <Dialog open={exportDialogOpen} onOpenChange={setExportDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>导出大纲规则</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <label htmlFor="exportFileName" className="text-sm col-span-1">
                文件名
              </label>
              <Input 
                id="exportFileName"
                className="col-span-3"
                value={exportFileName}
                onChange={(e) => setExportFileName(e.target.value)}
                placeholder="outline-rules.json"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setExportDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handleExportRules}>
              <Download className="mr-2 h-4 w-4" />
              导出
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 规则选择对话框 */}
      <Dialog open={isRuleSelectOpen} onOpenChange={cancelRuleSelection}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>选择要使用的规则</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <ScrollArea className="h-[300px] pr-4">
              {rules.map((rule, index) => (
                <div key={index} className="flex items-start space-x-2 py-2 border-b last:border-b-0">
                  <Checkbox 
                    id={`rule-${index}`}
                    checked={selectedRules.some(r => r.rule_name === rule.rule_name)}
                    onCheckedChange={() => toggleRuleSelection(rule)}
                  />
                  <div className="grid gap-1.5 leading-none">
                    <label
                      htmlFor={`rule-${index}`}
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                      {rule.rule_name}
                    </label>
                    <p className="text-xs text-muted-foreground">
                      {rule.explanation}
                    </p>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {rule.parameters.map((param, i) => (
                        <span key={i} className="inline-block px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-md text-xs">
                          {param}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </ScrollArea>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={cancelRuleSelection}>
              取消
            </Button>
            <Button 
              onClick={startOutlineGeneration} 
              disabled={isGenerating || selectedRules.length === 0}
            >
              {isGenerating ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Check className="mr-2 h-4 w-4" />
              )}
              生成大纲
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default OutlineLibrary;
