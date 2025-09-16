import { useState } from 'react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { useSettings } from '@/contexts/SettingsContext';
import { useTokenCount } from '@/hooks/useTokenCount';
import { ChapterOutlineFile, ChapterOutline } from '@/types/outline';
import { ChapterOutlineService } from '@/services/ChapterOutlineService';

export const useChapterOutlineGeneration = () => {
  const { user } = useAuth();
  const { settings } = useSettings();
  const { isLimitExceeded, checkLimit, totalTokens, tokenLimit } = useTokenCount();
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [currentFile, setCurrentFile] = useState<ChapterOutlineFile | null>(null);
  const [generatedChapters, setGeneratedChapters] = useState<ChapterOutline[]>([]);

  // 触发AI操作完成事件
  const triggerAIComplete = () => {
    console.log('章纲生成完成，触发token更新事件');
    const event = new CustomEvent('ai-operation-complete');
    window.dispatchEvent(event);
  };

  // 打开章纲生成对话框
  const openDialog = (sourceOutline: string, sourceOutlineName: string) => {
    console.log('openDialog被调用:', sourceOutlineName);
    
    // 创建新的章纲文件
    const fileName = `${sourceOutlineName}-章纲-${new Date().toLocaleString('zh-CN', { 
      year: 'numeric', 
      month: '2-digit', 
      day: '2-digit', 
      hour: '2-digit', 
      minute: '2-digit' 
    })}`;
    
    console.log('创建章纲文件:', fileName);
    
    const newFile = ChapterOutlineService.saveFile(fileName, undefined, sourceOutlineName);
    if (newFile) {
      console.log('章纲文件创建成功:', newFile.id);
      setCurrentFile({
        ...newFile,
        sourceOutline
      } as any);
      setIsDialogOpen(true);
      setGeneratedChapters([]);
    } else {
      toast.error('创建章纲文件失败');
    }
  };

  // 生成章纲
  const generateChapters = async (sourceOutline: string, continueBatch: boolean = false) => {
    if (!currentFile) {
      toast.error('章纲文件未初始化');
      return;
    }

    // 检查token限制
    if (isLimitExceeded) {
      toast.error('您的Token使用配额已耗尽，无法生成章纲', {
        duration: 5000,
        action: {
          label: '去充值',
          onClick: () => {
            window.location.href = '/profile';
          }
        }
      });
      return;
    }

    if (checkLimit(2000)) { // 预估章纲生成token消耗
      toast.error('您的Token配额即将耗尽，无法进行章纲生成操作', {
        duration: 5000,
        action: {
          label: '去充值',
          onClick: () => {
            window.location.href = '/profile';
          }
        }
      });
      return;
    }

    console.log('开始生成章纲，当前token使用情况:', `${totalTokens}/${tokenLimit}`);

    setIsGenerating(true);
    
    try {
      const nextBatch = continueBatch ? currentFile.currentBatch + 1 : 1;
      
      // 使用正确的项目ID构建完整API URL
      const projectId = 'fsbrmyqvzfbndwtkiugd';
      const apiUrl = `https://${projectId}.supabase.co/functions/v1/zhanggang_ai`;
      
      console.log("调用章纲生成AI函数，URL:", apiUrl);
      console.log("请求负载:", {
        mode: 'chapter',
        sourceOutline: sourceOutline.substring(0, 100) + "...",
        currentBatch: nextBatch,
        userId: user?.id || "未登录"
      });

      // 获取认证令牌
      let authToken = null;
      
      try {
        const tokenStr = localStorage.getItem('sb-fsbrmyqvzfbndwtkiugd-auth-token');
        if (tokenStr) {
          const tokenData = JSON.parse(tokenStr);
          authToken = tokenData.access_token;
          console.log("成功从localStorage获取认证令牌");
        }
      } catch (tokenError) {
        console.error("获取认证令牌失败:", tokenError);
      }

      // 创建请求头
      const headers = new Headers();
      headers.append('Content-Type', 'application/json');
      if (authToken) {
        headers.append('Authorization', `Bearer ${authToken}`);
      }

      // 发送请求到边缘函数
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          mode: 'chapter',
          sourceOutline,
          currentBatch: nextBatch,
          existingChapters: currentFile.chapters,
          userId: user?.id,
          outlinePrompt: settings?.outlinePrompt,
          outlineContext: settings?.outlineContext
        })
      });

      console.log("响应状态:", response.status, response.statusText);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error("错误响应:", errorText);
        
        let errorMessage = '生成章纲失败';
        try {
          const errorData = JSON.parse(errorText);
          errorMessage = errorData.error || errorMessage;
        } catch (e) {
          errorMessage = errorText || errorMessage;
        }
        
        throw new Error(errorMessage);
      }

      const data = await response.json();
      console.log("章纲生成API响应:", data);
      
      let chapters: ChapterOutline[] = [];
      
      try {
        // 简化解析逻辑：AI返回的是字符串格式的JSON
        let parsedData;
        if (typeof data.chapters === 'string') {
          // 清理可能的markdown代码块标记
          const cleanContent = data.chapters.replace(/^```json\s*|\s*```$/g, '').trim();
          console.log('清理后的章纲内容:', cleanContent);
          parsedData = JSON.parse(cleanContent);
        } else {
          parsedData = data.chapters;
        }
        
        console.log('解析后的章纲数据:', parsedData);
        
        // 检查数据格式并提取章节数组
        let chapterArray = [];
        if (parsedData && parsedData.chapters && Array.isArray(parsedData.chapters)) {
          chapterArray = parsedData.chapters;
        } else if (Array.isArray(parsedData)) {
          chapterArray = parsedData;
        } else {
          throw new Error('章纲数据格式不正确，无法找到chapters数组');
        }
        
        if (chapterArray.length === 0) {
          throw new Error('章纲数据为空');
        }
        
        // 转换为标准格式
        chapters = chapterArray.map((ch: any, index: number) => ({
          id: crypto.randomUUID(),
          title: ch.title || `第${(nextBatch - 1) * 10 + index + 1}章`,
          content: ch.content || '章节内容生成失败',
          chapterNumber: (nextBatch - 1) * 10 + index + 1,
          createdAt: new Date().toISOString()
        }));
        
        console.log(`成功解析 ${chapters.length} 个章纲`);
        
      } catch (parseError) {
        console.error('解析章纲失败，原始数据:', data);
        console.error('解析错误详情:', parseError);
        toast.error(`章纲解析失败: ${parseError instanceof Error ? parseError.message : '未知错误'}`);
        return;
      }
      
      if (chapters.length > 0) {
        // 保存章纲到文件
        const success = ChapterOutlineService.addChaptersToFile(currentFile.id, chapters);
        if (success) {
          // 更新当前文件状态
          const updatedFile = ChapterOutlineService.getFileById(currentFile.id);
          if (updatedFile) {
            setCurrentFile(updatedFile);
          }
          setGeneratedChapters(chapters);
          console.log(`章纲生成完成，总计 ${updatedFile.totalChapters} 章`);
          toast.success(`成功生成 ${chapters.length} 个章纲`);
          
          // 触发token使用量更新
          triggerAIComplete();
          
          // 确保UI更新完成
          setTimeout(() => {
            console.log('章纲生成状态更新完成');
          }, 100);
        } else {
          toast.error('保存章纲失败');
        }
      } else {
        toast.warning('章纲生成完成，但内容为空');
      }
    } catch (error) {
      console.error('生成章纲失败:', error);
      const errorMessage = error instanceof Error ? error.message : '未知错误';
      toast.error(`生成章纲失败: ${errorMessage}`);
    } finally {
      setIsGenerating(false);
    }
  };

  // 继续生成下一批章纲
  const continueGeneration = async () => {
    if (!currentFile || !(currentFile as any).sourceOutline) {
      toast.error('无法继续生成，缺少源大纲信息');
      return;
    }
    
    await generateChapters((currentFile as any).sourceOutline, true);
  };

  // 关闭对话框
  const closeDialog = () => {
    setIsDialogOpen(false);
    setCurrentFile(null);
    setGeneratedChapters([]);
  };

  // 保存章纲文件
  const saveChapterFile = async (fileName: string) => {
    if (!currentFile) {
      return false;
    }

    const success = ChapterOutlineService.renameFile(currentFile.id, fileName);
    if (success) {
      const updatedFile = ChapterOutlineService.getFileById(currentFile.id);
      if (updatedFile) {
        setCurrentFile(updatedFile);
      }
      toast.success('章纲文件保存成功');
      
      // 触发一个自定义事件通知其他组件文件已保存
      const event = new CustomEvent('chapter-outline-saved', {
        detail: { fileId: currentFile.id, fileName }
      });
      window.dispatchEvent(event);
      
      return true;
    } else {
      toast.error('保存章纲文件失败');
      return false;
    }
  };

  return {
    isGenerating,
    isDialogOpen,
    currentFile,
    generatedChapters,
    openDialog,
    generateChapters,
    continueGeneration,
    closeDialog,
    saveChapterFile
  };
};