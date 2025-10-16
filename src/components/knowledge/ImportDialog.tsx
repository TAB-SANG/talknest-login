
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle, FileJson, FileSpreadsheet, Upload } from 'lucide-react';
import { toast } from 'sonner';

type ImportFormat = 'json' | 'csv';
type KnowledgeEntry = {
  axis: string;
  tag: string;
  explanation?: string;
  examples?: string;
};

interface ImportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onImport: (entries: KnowledgeEntry[]) => Promise<void>;
}

const ImportDialog = ({ open, onOpenChange, onImport }: ImportDialogProps) => {
  const [importFormat, setImportFormat] = useState<ImportFormat>('json');
  const [importContent, setImportContent] = useState('');
  const [isImporting, setIsImporting] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [previewData, setPreviewData] = useState<KnowledgeEntry[]>([]);

  // CSV template
  const csvTemplate = `轴,标签,解释,示例
情节,冒险,主角踏上未知的旅程，经历各种挑战和奇遇,《哈利波特》、《指环王》
风格,悬疑,通过制造悬念和谜团吸引读者,《达芬奇密码》、《东方快车谋杀案》`;

  // JSON template
  const jsonTemplate = JSON.stringify([
    {
      "axis": "情节",
      "tag": "冒险",
      "explanation": "主角踏上未知的旅程，经历各种挑战和奇遇",
      "examples": "《哈利波特》、《指环王》"
    },
    {
      "axis": "风格",
      "tag": "悬疑",
      "explanation": "通过制造悬念和谜团吸引读者",
      "examples": "《达芬奇密码》、《东方快车谋杀案》"
    }
  ], null, 2);

  // Parse and validate import content
  const validateAndPreview = () => {
    setValidationError(null);
    setPreviewData([]);

    try {
      let parsedData: KnowledgeEntry[] = [];

      if (importFormat === 'json') {
        if (!importContent.trim()) {
          setValidationError('请输入JSON数据');
          return false;
        }

        parsedData = JSON.parse(importContent);
        
        if (!Array.isArray(parsedData)) {
          setValidationError('JSON数据必须是数组格式');
          return false;
        }

      } else if (importFormat === 'csv') {
        if (!importContent.trim()) {
          setValidationError('请输入CSV数据');
          return false;
        }

        const lines = importContent.trim().split('\n');
        if (lines.length < 2) {
          setValidationError('CSV至少需要包含表头和一行数据');
          return false;
        }

        const headers = lines[0].split(',');
        if (headers.length < 2) {
          setValidationError('CSV表头至少需要包含"轴"和"标签"两列');
          return false;
        }

        // Skip header row
        for (let i = 1; i < lines.length; i++) {
          const values = lines[i].split(',');
          if (values.length >= 2) {
            parsedData.push({
              axis: values[0].trim(),
              tag: values[1].trim(),
              explanation: values.length > 2 ? values[2].trim() : undefined,
              examples: values.length > 3 ? values[3].trim() : undefined
            });
          }
        }
      }

      // Validate required fields
      for (let i = 0; i < parsedData.length; i++) {
        const entry = parsedData[i];
        if (!entry.axis || !entry.tag) {
          setValidationError(`第${i+1}行数据缺少必填字段"轴"或"标签"`);
          return false;
        }
      }

      setPreviewData(parsedData.slice(0, 5)); // Show first 5 entries as preview
      return parsedData;
    } catch (error) {
      setValidationError(`解析失败: ${error instanceof Error ? error.message : '未知错误'}`);
      return false;
    }
  };

  const handleImport = async () => {
    const data = validateAndPreview();
    if (!data) return;

    setIsImporting(true);
    try {
      await onImport(data);
      toast.success(`成功导入 ${data.length} 条知识库条目`);
      setImportContent('');
      onOpenChange(false);
    } catch (error) {
      toast.error(`导入失败: ${error instanceof Error ? error.message : '未知错误'}`);
    } finally {
      setIsImporting(false);
    }
  };

  const loadTemplate = () => {
    setImportContent(importFormat === 'json' ? jsonTemplate : csvTemplate);
    setValidationError(null);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px]">
        <DialogHeader>
          <DialogTitle>批量导入标签维度知识库</DialogTitle>
          <DialogDescription>
            您可以通过JSON或CSV格式批量导入标签维度数据，轴和标签为必填项
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="json" onValueChange={(v) => setImportFormat(v as ImportFormat)}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="json" className="flex items-center gap-2">
              <FileJson className="h-4 w-4" />
              JSON格式
            </TabsTrigger>
            <TabsTrigger value="csv" className="flex items-center gap-2">
              <FileSpreadsheet className="h-4 w-4" />
              CSV格式
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="json" className="space-y-4 py-4">
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <Label htmlFor="json-content">JSON数据（数组格式）</Label>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={loadTemplate}
                >
                  加载模板
                </Button>
              </div>
              <Textarea
                id="json-content"
                value={importContent}
                onChange={(e) => setImportContent(e.target.value)}
                placeholder={`[
  {
    "axis": "情节",
    "tag": "冒险",
    "explanation": "主角踏上未知的旅程",
    "examples": "《哈利波特》、《指环王》"
  }
]`}
                className="font-mono h-[250px]"
              />
            </div>
          </TabsContent>
          
          <TabsContent value="csv" className="space-y-4 py-4">
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <Label htmlFor="csv-content">CSV数据（含表头）</Label>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={loadTemplate}
                >
                  加载模板
                </Button>
              </div>
              <Textarea
                id="csv-content"
                value={importContent}
                onChange={(e) => setImportContent(e.target.value)}
                placeholder="轴,标签,解释,示例
情节,冒险,主角踏上未知的旅程,《哈利波特》、《指环王》"
                className="font-mono h-[250px]"
              />
            </div>
          </TabsContent>
        </Tabs>

        {validationError && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{validationError}</AlertDescription>
          </Alert>
        )}

        {previewData.length > 0 && (
          <div className="space-y-2">
            <Label>数据预览（前5条）</Label>
            <div className="border rounded-md p-4 max-h-[150px] overflow-y-auto">
              <ul className="space-y-2">
                {previewData.map((item, index) => (
                  <li key={index} className="text-sm">
                    <span className="font-medium">{item.axis} - {item.tag}</span>
                    {item.explanation && <span className="text-muted-foreground"> : {item.explanation}</span>}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            取消
          </Button>
          <Button 
            onClick={handleImport} 
            disabled={isImporting || !importContent.trim()}
            className="flex items-center gap-2"
          >
            {isImporting ? (
              <>
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-background border-t-transparent"></div>
                导入中...
              </>
            ) : (
              <>
                <Upload className="h-4 w-4" />
                验证并导入
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ImportDialog;
