
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Table, 
  TableBody, 
  TableCaption, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Upload, Wand } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { OutlineRule } from '@/components/settings/import/types';

const OutlineLibrary = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [outlineRules, setOutlineRules] = useState<OutlineRule[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleBackToDashboard = () => {
    navigate('/dashboard');
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      toast({
        title: "错误",
        description: "请选择一个文件",
        variant: "destructive",
      });
      return;
    }

    if (file.type !== 'application/json') {
      toast({
        title: "格式错误",
        description: "请上传JSON格式的文件",
        variant: "destructive",
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target?.result as string);
        
        // Validate JSON structure
        if (!Array.isArray(json)) {
          throw new Error('文件格式错误：应为数组');
        }
        
        for (const rule of json) {
          if (!rule.rule_name || !rule.parameters || !rule.explanation) {
            throw new Error('文件格式错误：规则必须包含 rule_name、parameters 和 explanation');
          }
        }
        
        setOutlineRules(json);
        toast({
          title: "上传成功",
          description: `已加载 ${json.length} 条大纲规则`,
        });
      } catch (error) {
        toast({
          title: "解析错误",
          description: error instanceof Error ? error.message : "JSON格式错误",
          variant: "destructive",
        });
      }
    };
    reader.readAsText(file);
  };

  const handleGenerateOutline = async () => {
    if (outlineRules.length === 0) {
      toast({
        title: "错误",
        description: "请先上传大纲规则",
        variant: "destructive",
      });
      return;
    }

    setIsGenerating(true);
    
    try {
      // Mock AI generation (replace with actual implementation later)
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      toast({
        title: "生成成功",
        description: "大纲生成完成",
      });
    } catch (error) {
      toast({
        title: "生成失败",
        description: error instanceof Error ? error.message : "未知错误",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="container mx-auto py-8">
      <div className="flex justify-between items-center mb-8">
        <Button 
          variant="ghost" 
          onClick={handleBackToDashboard}
          className="flex items-center gap-2 button-3d"
        >
          <ArrowLeft size={16} />
          返回主页
        </Button>
        <h1 className="text-2xl font-bold purple-gradient-text">大纲库</h1>
        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            className="flex items-center gap-2 button-3d"
            onClick={() => document.getElementById('file-upload')?.click()}
          >
            <Upload size={16} />
            上传规则
          </Button>
          <input 
            type="file" 
            id="file-upload" 
            accept=".json" 
            className="hidden" 
            onChange={handleFileUpload} 
          />
          <Button 
            onClick={handleGenerateOutline} 
            disabled={outlineRules.length === 0 || isGenerating}
            className="flex items-center gap-2 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 button-3d"
          >
            <Wand size={16} />
            生成大纲
            {isGenerating && <span className="ml-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />}
          </Button>
        </div>
      </div>

      <Card className="card-3d">
        <CardHeader>
          <CardTitle>大纲规则</CardTitle>
          <CardDescription>上传的大纲规则将在这里显示</CardDescription>
        </CardHeader>
        <CardContent>
          {outlineRules.length > 0 ? (
            <Table>
              <TableCaption>共 {outlineRules.length} 条大纲规则</TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead>规则名称</TableHead>
                  <TableHead>参数</TableHead>
                  <TableHead className="w-[40%]">说明</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {outlineRules.map((rule, index) => (
                  <TableRow key={index}>
                    <TableCell className="font-medium">{rule.rule_name}</TableCell>
                    <TableCell>{rule.parameters.join(', ')}</TableCell>
                    <TableCell>{rule.explanation}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <p>请上传JSON格式的大纲规则文件</p>
              <p className="text-xs mt-2">格式示例：[{"rule_name": "规则名", "parameters": [1, 2], "explanation": "规则说明"}]</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default OutlineLibrary;
