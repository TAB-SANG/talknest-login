
import React, { useState, useRef } from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter 
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Upload, 
  FileText, 
  AlertCircle, 
  Check,
  Loader2
} from 'lucide-react';
import { OutlineRule } from '@/types/outline';
import { toast } from 'sonner';

interface OutlineImportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onImport: (rules: OutlineRule[], fileName: string) => void;
}

const OutlineImportDialog: React.FC<OutlineImportDialogProps> = ({
  open,
  onOpenChange,
  onImport
}) => {
  const [importType, setImportType] = useState<'json' | 'csv'>('json');
  const [fileName, setFileName] = useState<string>('');
  const [previewData, setPreviewData] = useState<OutlineRule[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Reset state when dialog closes
  React.useEffect(() => {
    if (!open) {
      setImportType('json');
      setFileName('');
      setPreviewData([]);
      setLoading(false);
      setErrorMessage(null);
    }
  }, [open]);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setLoading(true);
    setErrorMessage(null);
    setPreviewData([]);
    
    try {
      const defaultFileName = file.name.split('.')[0] || '导入数据';
      setFileName(defaultFileName);
      
      const content = await readFileContent(file);
      
      if (importType === 'json') {
        parseJsonData(content);
      } else {
        parseCsvData(content);
      }
    } catch (error) {
      console.error('导入错误:', error);
      setErrorMessage(`导入失败: ${error instanceof Error ? error.message : '未知错误'}`);
    } finally {
      setLoading(false);
    }
  };

  const readFileContent = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target?.result as string);
      reader.onerror = (e) => reject(new Error('文件读取失败'));
      reader.readAsText(file);
    });
  };

  const parseJsonData = (content: string) => {
    try {
      const data = JSON.parse(content);
      
      if (!Array.isArray(data)) {
        throw new Error('JSON数据必须是数组格式');
      }
      
      const validRules = data.filter(rule => 
        rule.rule_name && 
        Array.isArray(rule.parameters) && 
        rule.explanation
      );
      
      if (validRules.length === 0) {
        throw new Error('没有找到有效的大纲规则');
      }
      
      if (validRules.length !== data.length) {
        toast.warning('部分规则格式不正确，已过滤');
      }
      
      setPreviewData(validRules);
    } catch (error) {
      throw new Error(`JSON解析失败: ${error instanceof Error ? error.message : '未知错误'}`);
    }
  };

  const parseCsvData = (content: string) => {
    try {
      const lines = content.split('\n');
      
      if (lines.length <= 1) {
        throw new Error('CSV文件内容不足');
      }
      
      const headers = lines[0].split(',');
      const requiredHeaders = ['rule_name', 'parameters', 'explanation'];
      
      const hasRequiredHeaders = requiredHeaders.every(header => 
        headers.some(h => h.trim() === header)
      );
      
      if (!hasRequiredHeaders) {
        throw new Error('CSV文件缺少必要的标题列: rule_name, parameters, explanation');
      }
      
      const rules: OutlineRule[] = [];
      
      for (let i = 1; i < lines.length; i++) {
        if (!lines[i].trim()) continue;
        
        const values = lines[i].split(',');
        const rule: Record<string, any> = {};
        
        headers.forEach((header, index) => {
          const trimmedHeader = header.trim();
          if (trimmedHeader === 'parameters') {
            try {
              rule[trimmedHeader] = JSON.parse(values[index] || '[]');
            } catch {
              rule[trimmedHeader] = [];
            }
          } else {
            rule[trimmedHeader] = values[index] || '';
          }
        });
        
        if (rule.rule_name && Array.isArray(rule.parameters) && rule.explanation) {
          rules.push(rule as OutlineRule);
        }
      }
      
      if (rules.length === 0) {
        throw new Error('没有找到有效的大纲规则');
      }
      
      setPreviewData(rules);
    } catch (error) {
      throw new Error(`CSV解析失败: ${error instanceof Error ? error.message : '未知错误'}`);
    }
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleImportConfirm = () => {
    if (previewData.length === 0) {
      return;
    }
    
    const finalFileName = fileName.trim() || `导入数据-${new Date().toLocaleString('zh-CN')}`;
    onImport(previewData, finalFileName);
    onOpenChange(false);
    toast.success('导入成功');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>导入大纲规则</DialogTitle>
        </DialogHeader>
        
        <Tabs value={importType} onValueChange={(v) => setImportType(v as 'json' | 'csv')}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="json">JSON格式</TabsTrigger>
            <TabsTrigger value="csv">CSV格式</TabsTrigger>
          </TabsList>
          
          <TabsContent value="json" className="space-y-4 pt-4">
            <p className="text-sm text-muted-foreground">
              导入JSON格式的大纲规则文件。格式必须是规则数组，每条规则包含rule_name、parameters和explanation字段。
            </p>
            
            <div className="flex justify-center py-8">
              <Button 
                onClick={handleImportClick}
                variant="outline" 
                className="flex gap-2 button-3d"
                disabled={loading}
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                选择JSON文件
              </Button>
              <Input
                ref={fileInputRef}
                type="file"
                accept=".json"
                className="hidden"
                onChange={handleFileSelect}
                onClick={(e) => (e.currentTarget.value = '')} // 允许选择同一文件
              />
            </div>
          </TabsContent>
          
          <TabsContent value="csv" className="space-y-4 pt-4">
            <p className="text-sm text-muted-foreground">
              导入CSV格式的大纲规则文件。CSV必须包含rule_name、parameters和explanation列。
              parameters列应包含JSON数组格式的参数，例如：[1,2,3]。
            </p>
            
            <div className="flex justify-center py-8">
              <Button 
                onClick={handleImportClick}
                variant="outline" 
                className="flex gap-2 button-3d"
                disabled={loading}
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                选择CSV文件
              </Button>
              <Input
                ref={fileInputRef}
                type="file"
                accept=".csv"
                className="hidden"
                onChange={handleFileSelect}
                onClick={(e) => (e.currentTarget.value = '')} // 允许选择同一文件
              />
            </div>
          </TabsContent>
        </Tabs>
        
        {errorMessage && (
          <div className="flex items-center gap-2 bg-destructive/10 text-destructive rounded-md p-3">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <p className="text-sm">{errorMessage}</p>
          </div>
        )}
        
        {previewData.length > 0 && (
          <>
            <div className="space-y-2">
              <Label htmlFor="fileName">文件名称</Label>
              <Input
                id="fileName"
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
                placeholder="输入文件名称"
              />
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <Label>预览数据</Label>
                <span className="text-sm text-muted-foreground">共 {previewData.length} 条规则</span>
              </div>
              <ScrollArea className="h-[200px] border rounded-md p-4">
                <div className="space-y-3">
                  {previewData.slice(0, 5).map((rule, index) => (
                    <div key={index} className="border-b pb-2 last:border-b-0">
                      <p className="font-medium">{rule.rule_name}</p>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {rule.parameters.map((param, i) => (
                          <span key={i} className="inline-block px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-md text-xs">
                            {param}
                          </span>
                        ))}
                      </div>
                      <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{rule.explanation}</p>
                    </div>
                  ))}
                  {previewData.length > 5 && (
                    <p className="text-sm text-muted-foreground">还有 {previewData.length - 5} 条规则未显示...</p>
                  )}
                </div>
              </ScrollArea>
            </div>
          </>
        )}
        
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            取消
          </Button>
          <Button 
            onClick={handleImportConfirm}
            disabled={previewData.length === 0}
          >
            <Check className="mr-2 h-4 w-4" />
            确认导入
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default OutlineImportDialog;
