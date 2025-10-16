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

interface RawRuleData {
  [key: string]: any;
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

  // 字段映射配置，将不同的字段名映射到我们的标准字段
  const fieldMappings = {
    // 规则名称映射
    rule_name: ['rule_name', 'rule_type', 'name', 'ruleName', 'title'],
    // 参数映射
    parameters: ['parameters', 'params', 'trigger_frequency'],
    // 用处映射
    purpose: ['purpose', 'role', 'usage'],
    // 内容映射
    content: ['content', 'description'],
    // 章节周期映射
    chapter_cycle: ['chapter_cycle', 'cycle', 'frequency', 'duration'],
    // 放置位置映射
    placement: ['placement', 'position', 'place'],
    // 如何吸引读者映射
    reader_attraction: ['reader_attraction', 'attract_reader', 'attraction'],
    // 适用小说类别映射
    novel_types: ['novel_types', 'applicable_context', 'novel_type', 'genres']
  };

  // 获取字段的值，根据映射规则
  const getFieldValue = (data: RawRuleData, fieldType: keyof typeof fieldMappings, defaultValue: any = ''): any => {
    const possibleKeys = fieldMappings[fieldType];
    
    for (const key of possibleKeys) {
      if (data[key] !== undefined) {
        return data[key];
      }
    }
    
    return defaultValue;
  };

  // 处理参数字段的转换 - 统一返回 string[]
  const parseParameters = (data: RawRuleData): string[] => {
    // 首先尝试从parameters字段获取
    const paramsValue = getFieldValue(data, 'parameters', null);
    
    // 如果已经是数组，转换为字符串数组
    if (Array.isArray(paramsValue)) {
      return paramsValue.map(p => String(p));
    }
    
    // 如果是trigger_frequency格式 (如 "3-5")
    if (typeof paramsValue === 'string') {
      const matches = paramsValue.match(/(\d+)-(\d+)/);
      if (matches) {
        return [matches[1], matches[2]];
      }
      
      // 如果是单个数字
      const num = parseInt(paramsValue);
      if (!isNaN(num)) {
        return [String(num)];
      }
    }
    
    // 如果是数字
    if (typeof paramsValue === 'number') {
      return [String(paramsValue)];
    }
    
    // 默认返回空数组
    return [];
  };

  // 转换原始数据到标准OutlineRule格式
  const convertToOutlineRule = (rawData: RawRuleData): OutlineRule => {
    const parameters = parseParameters(rawData);
    
    return {
      id: crypto.randomUUID(), // 为导入的规则生成 id
      rule_name: getFieldValue(rawData, 'rule_name', '未命名规则'),
      parameters: parameters,
      explanation: rawData.explanation || getFieldValue(rawData, 'content', ''),
      purpose: getFieldValue(rawData, 'purpose', ''),
      content: getFieldValue(rawData, 'content', ''),
      chapter_cycle: getFieldValue(rawData, 'chapter_cycle', ''),
      placement: getFieldValue(rawData, 'placement', ''),
      reader_attraction: getFieldValue(rawData, 'reader_attraction', ''),
      novel_types: getFieldValue(rawData, 'novel_types', '')
    };
  };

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
      
      const convertedRules: OutlineRule[] = data.map(rawRule => convertToOutlineRule(rawRule));
      
      if (convertedRules.length === 0) {
        throw new Error('没有找到有效的大纲规则');
      }
      
      setPreviewData(convertedRules);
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
      
      const headers = lines[0].split(',').map(h => h.trim());
      
      // 检查是否有任何可以映射的字段
      let hasValidField = false;
      for (const mappingKey in fieldMappings) {
        const mappingOptions = fieldMappings[mappingKey as keyof typeof fieldMappings];
        if (mappingOptions.some(option => headers.includes(option))) {
          hasValidField = true;
          break;
        }
      }
      
      if (!hasValidField) {
        throw new Error('CSV文件缺少可识别的标题列');
      }
      
      const rawRules: RawRuleData[] = [];
      
      for (let i = 1; i < lines.length; i++) {
        if (!lines[i].trim()) continue;
        
        const values = lines[i].split(',');
        const rule: Record<string, any> = {};
        
        headers.forEach((header, index) => {
          if (index < values.length) {
            rule[header] = values[index].trim();
          }
        });
        
        rawRules.push(rule);
      }
      
      const convertedRules = rawRules.map(rawRule => convertToOutlineRule(rawRule));
      
      if (convertedRules.length === 0) {
        throw new Error('没有找到有效的大纲规则');
      }
      
      setPreviewData(convertedRules);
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
    toast.success(`成功导入${previewData.length}条规则`);
  };

  // 获取展示参数的字符串
  const getParametersString = (params: string[]): string => {
    if (params.length === 2) {
      return `${params[0]}-${params[1]}`;
    } else if (params.length === 1) {
      return params[0];
    }
    return params.join(', ');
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
              导入JSON格式的大纲规则文件。支持多种字段格式，包括{Object.keys(fieldMappings).join("、")}等。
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
              导入CSV格式的大纲规则文件。表头支持多种命名格式。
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
                        {rule.parameters.length > 0 && (
                          <span className="inline-block px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-md text-xs">
                            {getParametersString(rule.parameters)}
                          </span>
                        )}
                      </div>
                      <p className="text-sm mt-1">{rule.purpose || "用处: 未设置"}</p>
                      <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{rule.explanation || rule.content || "说明: 未设置"}</p>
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
