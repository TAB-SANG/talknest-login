import React, { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { FileText, BookOpenCheck, BookOpen, ListChecks, Save, Upload, Download, Edit, Plus, Trash2, ArrowLeftCircle, ArrowRightCircle, HelpCircle } from 'lucide-react';
import { OutlineFileService } from '@/services/OutlineFileService';
import { OutlineRule, OutlineFile } from '@/types/outline';
import { OutlineRuleItem } from '@/components/outline/OutlineRuleItem';
import { OutlineRuleDialog } from '@/components/outline/OutlineRuleDialog';
import { OutlineRuleImportDialog } from '@/components/outline/OutlineRuleImportDialog';
import { OutlineRuleExportDialog } from '@/components/outline/OutlineRuleExportDialog';
import { OutlineGeneratorAI } from '@/components/outline/OutlineGeneratorAI';
import { OutlineFileDropdown } from '@/components/outline/OutlineFileDropdown';
import { useAuth } from '@/hooks/useAuth';
import { useSettings } from '@/contexts/SettingsContext';
import { useAiFunctionTips } from '@/hooks/useAiFunctionTips';
import AiFunctionTipDialog from '@/components/ai/AiFunctionTipDialog';

interface Rule {
  id: string;
  rule_name: string;
  parameters: string[];
  explanation: string;
}

const OutlineGenerator = () => {
  const [fileName, setFileName] = useState<string>('');
  const [rules, setRules] = useState<OutlineRule[]>([]);
  const [selectedRule, setSelectedRule] = useState<OutlineRule | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false);
  const [isImportDialogOpen, setIsImportDialogOpen] = useState<boolean>(false);
  const [isExportDialogOpen, setIsExportDialogOpen] = useState<boolean>(false);
  const [isAiGeneratorOpen, setIsAiGeneratorOpen] = useState<boolean>(false);
  const [files, setFiles] = useState<OutlineFile[]>([]);
  const [selectedFile, setSelectedFile] = useState<OutlineFile | null>(null);
  const [isEditingFileName, setIsEditingFileName] = useState<boolean>(false);
  const [newFileName, setNewFileName] = useState<string>('');
  const [outlineContent, setOutlineContent] = useState<string>('');
  const [isSavingOutline, setIsSavingOutline] = useState<boolean>(false);
  const [isOutlineContentLoading, setIsOutlineContentLoading] = useState<boolean>(false);
  const [isOutlineContentEditing, setIsOutlineContentEditing] = useState<boolean>(false);
  const [isOutlineContentFullscreen, setIsOutlineContentFullscreen] = useState<boolean>(false);
  const [currentRuleIndex, setCurrentRuleIndex] = useState<number>(0);
  const [isRuleHelpOpen, setIsRuleHelpOpen] = useState<boolean>(false);
  const [isRuleHelpFullscreen, setIsRuleHelpFullscreen] = useState<boolean>(false);
  const navigate = useNavigate();
  const { user } = useAuth();
  const { settings } = useSettings();
  const { currentTip, showTip, closeTip, getFunctionName } = useAiFunctionTips();

  // 加载文件列表
  useEffect(() => {
    const loadedFiles = OutlineFileService.getSortedFiles();
    setFiles(loadedFiles);
  }, []);

  // 选择文件
  const handleFileSelect = (file: OutlineFile) => {
    setSelectedFile(file);
    setFileName(file.name);
    setRules(file.rules);
    setOutlineContent(file.outlineContent || '');
  };

  // 创建新文件
  const handleCreateFile = () => {
    if (OutlineFileService.isMaxFilesReached()) {
      toast.error(`已达到最大文件数量限制(${50})，请先删除一些文件`);
      return;
    }
    
    setFileName('');
    setRules([]);
    setSelectedFile(null);
    setOutlineContent('');
    setIsEditingFileName(true);
    setNewFileName(`大纲规则-${OutlineFileService.getFileCount() + 1}`);
  };

  // 保存文件
  const handleSaveFile = async () => {
    if (!fileName.trim()) {
      toast.error('请输入文件名');
      return;
    }

    if (selectedFile) {
      // 更新现有文件
      const success = OutlineFileService.renameFile(selectedFile.id, fileName);
      if (success) {
        OutlineFileService.updateFileRules(selectedFile.id, rules);
        OutlineFileService.updateOutlineContent(selectedFile.id, outlineContent);
        toast.success('文件已更新');
        setFiles(OutlineFileService.getSortedFiles());
        setSelectedFile({ ...selectedFile, name: fileName, rules: rules, outlineContent: outlineContent });
      } else {
        toast.error('更新文件失败');
      }
    } else {
      // 保存为新文件
      const newFile = OutlineFileService.saveFile(fileName, rules);
      if (newFile) {
        toast.success('文件已保存');
        setFiles(OutlineFileService.getSortedFiles());
        setSelectedFile(newFile);
      } else {
        toast.error('保存文件失败');
      }
    }
    setIsEditingFileName(false);
  };

  // 删除文件
  const handleDeleteFile = () => {
    if (!selectedFile) {
      toast.error('请选择要删除的文件');
      return;
    }
    
    const confirmDelete = window.confirm(`确定要删除文件 "${selectedFile.name}" 吗？`);
    if (!confirmDelete) return;

    const success = OutlineFileService.deleteFile(selectedFile.id);
    if (success) {
      toast.success('文件已删除');
      setFiles(OutlineFileService.getSortedFiles());
      setSelectedFile(null);
      setFileName('');
      setRules([]);
      setOutlineContent('');
    } else {
      toast.error('删除文件失败');
    }
  };

  // 添加规则
  const handleAddRule = () => {
    setSelectedRule(null);
    setIsDialogOpen(true);
  };

  // 编辑规则
  const handleEditRule = (rule: OutlineRule) => {
    setSelectedRule(rule);
    setIsDialogOpen(true);
  };

  // 删除规则
  const handleDeleteRule = (ruleToDelete: OutlineRule) => {
    const confirmDelete = window.confirm(`确定要删除规则 "${ruleToDelete.rule_name}" 吗？`);
    if (!confirmDelete) return;

    const success = OutlineFileService.deleteRule(selectedFile!.id, ruleToDelete.rule_name);
    if (success) {
      setRules(prevRules => prevRules.filter(rule => rule.rule_name !== ruleToDelete.rule_name));
      toast.success('规则已删除');
    } else {
      toast.error('删除规则失败');
    }
  };

  // 更新规则列表
  const updateRules = (newRule: OutlineRule) => {
    if (selectedRule) {
      // 更新现有规则
      const success = OutlineFileService.updateRule(selectedFile!.id, selectedRule.rule_name, newRule);
      if (success) {
        setRules(prevRules =>
          prevRules.map(rule =>
            rule.rule_name === selectedRule.rule_name ? newRule : rule
          )
        );
        toast.success('规则已更新');
      } else {
        toast.error('更新规则失败');
      }
    } else {
      // 添加新规则
      const success = OutlineFileService.addRuleToFile(selectedFile!.id, newRule);
      if (success) {
        setRules(prevRules => [...prevRules, newRule]);
        toast.success('规则已添加');
      } else {
        toast.error('添加规则失败，可能存在重名规则');
      }
    }
  };

  // 导入规则
  const handleImportRules = (importedRules: OutlineRule[]) => {
    if (!selectedFile) {
      toast.error('请先创建一个文件');
      return;
    }

    // 检查是否有重名规则
    const existingRuleNames = rules.map(rule => rule.rule_name);
    const duplicateRules = importedRules.filter(rule => existingRuleNames.includes(rule.rule_name));

    if (duplicateRules.length > 0) {
      toast.error(`导入失败，存在重名规则: ${duplicateRules.map(rule => rule.rule_name).join(', ')}`);
      return;
    }

    // 添加规则到文件
    const success = OutlineFileService.updateFileRules(selectedFile.id, [...rules, ...importedRules]);
    if (success) {
      setRules(prevRules => [...prevRules, ...importedRules]);
      toast.success(`成功导入 ${importedRules.length} 条规则`);
    } else {
      toast.error('导入规则失败');
    }
  };

  // 导出规则
  const handleExportRules = () => {
    setIsExportDialogOpen(true);
  };

  // 生成大纲
  const handleGenerateOutline = async () => {
    // 显示AI功能提示，如果返回true说明显示了提示，暂停执行
    if (showTip('outline')) {
      return;
    }

    if (!user) {
      toast.error('请先登录');
      return;
    }

    if (!selectedFile) {
      toast.error('请选择一个规则文件');
      return;
    }

    if (rules.length === 0) {
      toast.error('请添加至少一条规则');
      return;
    }

    setIsAiGeneratorOpen(true);
  };

  // 保存生成的大纲
  const handleSaveGeneratedOutline = (title: string, content: string) => {
    setIsSavingOutline(true);
    const savedOutline = OutlineFileService.saveGeneratedOutlineText(title, content);
    if (savedOutline) {
      toast.success('大纲已保存');
      setFiles(OutlineFileService.getSortedFiles());
      setOutlineContent(content);
    } else {
      toast.error('保存大纲失败');
    }
    setIsSavingOutline(false);
  };

  // 返回仪表盘
  const handleBackToDashboard = () => {
    navigate('/dashboard');
  };

  // 规则帮助
  const handleRuleHelp = () => {
    setIsRuleHelpOpen(true);
  };

  return (
    <>
      <div className="container mx-auto p-4">
        <Button variant="ghost" className="flex items-center gap-1 mb-4" onClick={handleBackToDashboard}>
          <ArrowLeftCircle className="h-4 w-4" />
          <span>返回仪表盘</span>
        </Button>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* 文件列表 */}
          <div className="md:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle>
                  大纲规则文件
                  <Button variant="ghost" size="icon" onClick={handleCreateFile} disabled={OutlineFileService.isMaxFilesReached()}>
                    <Plus className="h-4 w-4" />
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-2">
                <ScrollArea className="h-[450px] w-full">
                  <div className="space-y-1">
                    {files.map(file => (
                      <Button
                        key={file.id}
                        variant={selectedFile?.id === file.id ? 'default' : 'outline'}
                        className="w-full justify-start text-sm"
                        onClick={() => handleFileSelect(file)}
                      >
                        <FileText className="mr-2 h-4 w-4" />
                        {file.name}
                      </Button>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>

          {/* 文件编辑 */}
          <div className="md:col-span-2 space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  {isEditingFileName ? (
                    <div className="flex items-center space-x-2">
                      <Input
                        type="text"
                        value={newFileName}
                        onChange={e => setNewFileName(e.target.value)}
                        placeholder="文件名"
                        className="text-sm"
                      />
                      <Button size="sm" onClick={handleSaveFile}>
                        保存
                      </Button>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-3">
                      <span className="text-lg font-semibold">{fileName || '未选择文件'}</span>
                      {selectedFile && (
                        <Button variant="ghost" size="icon" onClick={() => {
                          setIsEditingFileName(true);
                          setNewFileName(fileName);
                        }}>
                          <Edit className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  )}
                  <div className="flex items-center space-x-2">
                    <Button variant="outline" size="sm" onClick={handleImportRules} disabled={!selectedFile}>
                      <Upload className="mr-2 h-4 w-4" />
                      导入规则
                    </Button>
                    <Button variant="outline" size="sm" onClick={handleExportRules} disabled={!selectedFile}>
                      <Download className="mr-2 h-4 w-4" />
                      导出规则
                    </Button>
                    <Button variant="destructive" size="sm" onClick={handleDeleteFile} disabled={!selectedFile}>
                      <Trash2 className="mr-2 h-4 w-4" />
                      删除文件
                    </Button>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* 规则列表 */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label>规则列表</Label>
                      <div className="flex items-center space-x-2">
                        <Button variant="ghost" size="icon" onClick={handleRuleHelp}>
                          <HelpCircle className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm" onClick={handleAddRule} disabled={!selectedFile}>
                          <Plus className="mr-2 h-4 w-4" />
                          添加规则
                        </Button>
                      </div>
                    </div>
                    <ScrollArea className="h-[300px] w-full">
                      <div className="space-y-1">
                        {rules.map((rule, index) => (
                          <OutlineRuleItem
                            key={rule.id}
                            rule={rule}
                            onEdit={() => handleEditRule(rule)}
                            onDelete={() => handleDeleteRule(rule)}
                            isSelected={selectedRule?.rule_name === rule.rule_name}
                            index={index}
                          />
                        ))}
                      </div>
                    </ScrollArea>
                  </div>

                  {/* 大纲内容 */}
                  <div className="space-y-2">
                    <Label>大纲内容</Label>
                    <div className="relative">
                      <Textarea
                        placeholder="在此处编辑大纲内容"
                        value={outlineContent}
                        onChange={e => OutlineFileService.updateOutlineContent(selectedFile!.id, e.target.value)}
                        className="resize-none h-[300px] text-sm"
                        readOnly={!isOutlineContentEditing}
                      />
                      <div className="absolute top-2 right-2 space-x-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setIsOutlineContentEditing(!isOutlineContentEditing)}
                        >
                          {isOutlineContentEditing ? <BookOpenCheck className="h-4 w-4" /> : <BookOpen className="h-4 w-4" />}
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-end">
              <Button
                variant="secondary"
                size="lg"
                className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white shadow-md hover:shadow-lg transition-all"
                onClick={handleGenerateOutline}
                disabled={!selectedFile || rules.length === 0}
              >
                <ListChecks className="mr-2 h-4 w-4" />
                生成大纲
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* 规则编辑弹窗 */}
      <OutlineRuleDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        rule={selectedRule}
        onSubmit={updateRules}
      />

      {/* 规则导入弹窗 */}
      <OutlineRuleImportDialog
        open={isImportDialogOpen}
        onOpenChange={setIsImportDialogOpen}
        onImport={handleImportRules}
      />

      {/* 规则导出弹窗 */}
      <OutlineRuleExportDialog
        open={isExportDialogOpen}
        onOpenChange={setIsExportDialogOpen}
        rules={rules}
      />

      {/* AI大纲生成器 */}
      <OutlineGeneratorAI
        open={isAiGeneratorOpen}
        onOpenChange={setIsAiGeneratorOpen}
        rules={rules}
        onSave={handleSaveGeneratedOutline}
        isSaving={isSavingOutline}
        fileName={fileName}
      />

      {/* AI功能提示弹框 */}
      <AiFunctionTipDialog
        open={currentTip.isOpen}
        onOpenChange={closeTip}
        functionName={getFunctionName(currentTip.functionType)}
      />
    </>
  );
};

export default OutlineGenerator;
