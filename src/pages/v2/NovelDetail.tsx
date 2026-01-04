import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import FontSettingsDialog from '@/components/novel/FontSettingsDialog';
import BackgroundSettingsDialog from '@/components/novel/BackgroundSettingsDialog';
import FormatDialog from '@/components/novel/FormatDialog';
import { SearchReplaceDialog } from '@/components/novel/SearchReplaceDialog';
import { ProofreadingDialog } from '@/components/novel/ProofreadingDialog';
import { OutlinePanel } from '@/components/v2/novel/OutlinePanel';
import { DetailedOutlinePanel } from '@/components/v2/novel/DetailedOutlinePanel';
import { ChapterOutlinePanel } from '@/components/v2/novel/ChapterOutlinePanel';
import { MaterialPanel } from '@/components/v2/novel/MaterialPanel';
import { SummaryPanel } from '@/components/v2/novel/SummaryPanel';
import { ImitationPanel } from '@/components/v2/novel/ImitationPanel';
import { PolishPanel } from '@/components/v2/novel/PolishPanel';
import { Search, Type, Undo2, Redo2, Wand2, Plus, Search as SearchIcon, Settings, FileText, Send, ChevronDown, Edit3, Save, X, CheckCircle, List, ScrollText, Layers, ArrowLeft, ChevronUp, ChevronDown as ChevronDownIcon, Trash2, Edit, Sparkles, Check, Key, Loader2 } from 'lucide-react';
import { useNovel } from '@/contexts/NovelContext';
import { useAuth } from '@/hooks/useAuth';
import { Novel } from '@/types/novel';
import OneClickContinueDialog from '@/components/v2/novel/OneClickContinueDialog';
import OneClickContinueButton from '@/components/v2/novel/OneClickContinueButton';
import GenerationConfigDrawer from '@/components/v2/novel/GenerationConfigDrawer';
import { useContinueWriting } from '@/hooks/novel/useContinueWriting';
import { prepareContextForContinueWriting } from '@/utils/continueWritingContext';
const NovelDetail = () => {
  const {
    id
  } = useParams<{
    id: string;
  }>();
  const navigate = useNavigate();
  const {
    novels,
    updateChapter,
    deleteChapter,
    moveChapterUp,
    moveChapterDown,
    addChapter,
    setNovels
  } = useNovel();
  const { user } = useAuth();
  const [selectedChapterId, setSelectedChapterId] = useState<string | null>(null);
  const [editingChapterId, setEditingChapterId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [editingContent, setEditingContent] = useState('');
  const [originalTitle, setOriginalTitle] = useState('');
  const [originalContent, setOriginalContent] = useState('');
  const [editingChapterTitleId, setEditingChapterTitleId] = useState<string | null>(null);
  const [tempChapterTitle, setTempChapterTitle] = useState('');

  // 历史记录管理
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [fontSettingsOpen, setFontSettingsOpen] = useState(false);
  const [backgroundSettingsOpen, setBackgroundSettingsOpen] = useState(false);
  const [searchReplaceOpen, setSearchReplaceOpen] = useState(false);
  const [proofreadingOpen, setProofreadingOpen] = useState(false);
  const [fontSettings, setFontSettings] = useState(() => {
    const saved = localStorage.getItem('fontSettings');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // If parsing fails, use defaults
      }
    }
    return {
      fontFamily: 'FangSong',
      fontSize: 16,
      lineHeight: 1.8,
      lineWidth: 800,
      autoSpacing: true,
      fontWeight: false,
      textColor: '#000000'
    };
  });
  const [backgroundSettings, setBackgroundSettings] = useState(() => {
    const saved = localStorage.getItem('backgroundSettings');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // If parsing fails, use defaults
      }
    }
    return {
      darkMode: false,
      theme: '海蓝灰'
    };
  });
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [autoSaveTimeoutId, setAutoSaveTimeoutId] = useState<NodeJS.Timeout | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);
  const [continueDialogOpen, setContinueDialogOpen] = useState(false);
  const [configDrawerOpen, setConfigDrawerOpen] = useState(false);

  // 一键续写hook
  const {
    isGenerating: isContinueWriting,
    progress: continueProgress,
    generatedContent: continueContent,
    settings: continueSettings,
    continueWriting,
    updateSettings: updateContinueSettings,
    reset: resetContinueWriting,
    isMinimized: isContinueMinimized,
    isMaximized: isContinueMaximized,
    minimizeDialog: minimizeContinueDialog,
    restoreDialog: restoreContinueDialog,
    toggleMaximize: toggleContinueMaximize,
  } = useContinueWriting();

  // 获取当前小说
  const novel = novels.find(n => n.id === id);
  const handleBackToNovels = () => {
    navigate('/v2/novels');
  };

  // 一键续写处理
  const handleStartContinueWriting = async () => {
    if (!editingChapterId || !novel) {
      toast.error("无法续写：未找到当前章节或小说");
      return;
    }

    try {
      // 使用新工具准备真实上下文
      const contexts = prepareContextForContinueWriting(
        novel,
        editingChapterId,
        continueSettings
      );
      
      // 调用续写，传入所有准备好的上下文和文件匹配结果
      // 步骤详情现在会在对话框中显示
      await continueWriting(
        contexts.currentChapterOutline,
        contexts.previousChapters,
        contexts.previousChapterOutlines,
        contexts.nextChapterOutlines,
        contexts.previousSummaries,
        contexts.detailedOutline,
        contexts.mainOutline,
        contexts.layeredSummaries,
        contexts.imitationContent,
        contexts.materialContent,
        continueSettings,
        contexts.foundFiles  // 传递文件匹配结果
      );
    } catch (error) {
      console.error('Continue writing error:', error);
      toast.error("续写失败: " + (error instanceof Error ? error.message : "未知错误"));
    }
  };

  const handleSaveContinueContent = () => {
    if (continueContent && editingChapterId) {
      const newContent = editingContent + '\n\n' + continueContent;
      setEditingContent(newContent);
      
      // 添加到历史记录
      const newHistory = history.slice(0, historyIndex + 1);
      newHistory.push(newContent);
      setHistory(newHistory);
      setHistoryIndex(newHistory.length - 1);
      
      toast.success('续写内容已添加到章节');
      setContinueDialogOpen(false);
      resetContinueWriting();
    }
  };

  const handleRegenerateContinue = () => {
    resetContinueWriting();
    handleStartContinueWriting();
  };

  // 如果小说不存在，显示错误信息
  if (!novel) {
    return <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">小说不存在</h1>
          <p className="text-muted-foreground mb-4">您访问的小说可能已被删除或不存在。</p>
          <Button onClick={handleBackToNovels}>
            返回小说库
          </Button>
        </div>
      </div>;
  }
  const selectedChapter = selectedChapterId ? novel.chapters.find(c => c.id === selectedChapterId) : null;
  // 带保存缓冲的操作处理函数
  const handleActionWithSaveBuffer = (action: () => void) => {
    if (editingChapterId && autoSaveTimeoutId) {
      // 如果正在编辑且有待保存的内容，设置等待的操作
      setPendingAction(() => action);
      // 立即触发自动保存
      if (autoSaveTimeoutId) {
        clearTimeout(autoSaveTimeoutId);
        setAutoSaveTimeoutId(null);
      }
      performAutoSave();
    } else {
      // 没有待保存内容，直接执行操作
      action();
    }
  };

  const handleSelectChapter = (chapterId: string) => {
    const selectAction = () => {
      const chapter = novel.chapters.find(c => c.id === chapterId);
      if (chapter) {
        handleEditChapter(chapterId, chapter.title, chapter.content);
      }
    };

    if (editingChapterId && chapterId !== editingChapterId) {
      handleActionWithSaveBuffer(selectAction);
    } else {
      selectAction();
    }
  };
  const handleEditChapter = (chapterId: string, title: string, content: string) => {
    setEditingChapterId(chapterId);
    setEditingTitle(title);
    setEditingContent(content);
    setOriginalTitle(title);
    setOriginalContent(content);
    setSelectedChapterId(chapterId);
    // 延迟初始化：先不设置历史记录，减少切换时的开销
    setHistory([]);
    setHistoryIndex(-1);
  };

  // 格式化保存内容
  const formatContentForSave = useCallback((content: string) => {
    if (!content) return content;
    let formattedContent = content;

    // 处理段落缩进：为每个非空行前面添加两个全角空格
    const lines = formattedContent.split('\n');
    const indentedLines = lines.map(line => {
      // 如果行不为空且不是以全角空格开头，则添加缩进
      if (line.trim() && !line.startsWith('　　')) {
        return '　　' + line.trim();
      }
      return line;
    });
    formattedContent = indentedLines.join('\n');

    // 如果开启了自动空行，在段落之间添加空行
    if (fontSettings.autoSpacing) {
      const paragraphs = formattedContent.split('\n').filter(line => line.trim());
      formattedContent = paragraphs.join('\n\n');
    }
    return formattedContent;
  }, [fontSettings.autoSpacing]);

  // 自动保存函数
  const performAutoSave = useCallback(async () => {
    if (!editingChapterId || !editingTitle.trim()) {
      return;
    }

    // 检查是否有实际变更
    const formattedContent = formatContentForSave(editingContent);
    const formattedOriginalContent = formatContentForSave(originalContent);
    
    if (editingTitle === originalTitle && formattedContent === formattedOriginalContent) {
      // 没有变更，直接执行等待的操作
      if (pendingAction) {
        pendingAction();
        setPendingAction(null);
      }
      return;
    }

    try {
      setIsSaving(true);
      await updateChapter(novel.id, editingChapterId, editingTitle, formattedContent);
      console.info('自动保存成功:', { chapterId: editingChapterId });
      
      // 更新原始内容为当前保存的内容
      setOriginalTitle(editingTitle);
      setOriginalContent(editingContent);
      
      // 保存完成后立即执行等待的操作并隐藏保存状态
      setIsSaving(false);
      if (pendingAction) {
        pendingAction();
        setPendingAction(null);
      }
    } catch (error) {
      console.error('自动保存失败:', error);
      setIsSaving(false);
      // 保存失败时也要执行等待的操作
      if (pendingAction) {
        pendingAction();
        setPendingAction(null);
      }
    }
  }, [editingChapterId, editingTitle, editingContent, originalTitle, originalContent, novel.id, updateChapter, formatContentForSave, pendingAction]);

  // 监听编辑内容变化，实现自动保存
  useEffect(() => {
    if (!editingChapterId) return;

    // 清除之前的定时器
    if (autoSaveTimeoutId) {
      clearTimeout(autoSaveTimeoutId);
    }

    // 设置新的自动保存定时器（防抖处理，1秒后保存）
    const timeoutId = setTimeout(() => {
      performAutoSave();
    }, 1000);

    setAutoSaveTimeoutId(timeoutId);

    // 清理函数
    return () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [editingTitle, editingContent, editingChapterId, performAutoSave]);

  const handleSaveEdit = async () => {
    if (!editingChapterId || !editingTitle.trim()) {
      toast.error('章节标题不能为空');
      return;
    }
    try {
      // 保存时格式化内容
      const formattedContent = formatContentForSave(editingContent);
      await updateChapter(novel.id, editingChapterId, editingTitle, formattedContent);
      
      // 更新原始内容为当前保存的内容
      setOriginalTitle(editingTitle);
      setOriginalContent(editingContent);
      
      // 清除自动保存定时器
      if (autoSaveTimeoutId) {
        clearTimeout(autoSaveTimeoutId);
        setAutoSaveTimeoutId(null);
      }
      
      toast.success('章节保存成功');
    } catch (error) {
      console.error('保存章节失败:', error);
      toast.error('保存章节失败');
    }
  };

  const handleCancelEdit = () => {
    setEditingChapterId(null);
    setEditingTitle('');
    setEditingContent('');
    setOriginalTitle('');
    setOriginalContent('');
    setHistory([]);
    setHistoryIndex(-1);
    
    // 清除自动保存定时器
    if (autoSaveTimeoutId) {
      clearTimeout(autoSaveTimeoutId);
      setAutoSaveTimeoutId(null);
    }
  };
  const handleDeleteChapter = async (chapterId: string) => {
    if (!confirm('确定要删除这个章节吗？')) return;
    
    try {
      // 找到要删除的章节索引
      const chapterIndex = novel.chapters.findIndex(c => c.id === chapterId);
      if (chapterIndex === -1) {
        toast.error('章节不存在');
        return;
      }

      // 创建新的章节数组，移除指定章节
      const remainingChapters = novel.chapters.filter(c => c.id !== chapterId);
      
      // 重新编号剩余章节
      const renumberedChapters = remainingChapters.map((chapter, index) => {
        const currentTitle = chapter.title;
        // 提取用户自定义标题部分
        const customTitleMatch = currentTitle.match(/^第\d+章\s*(.*)$/);
        const customTitle = customTitleMatch ? customTitleMatch[1] : currentTitle;
        const newTitle = `第${index + 1}章  ${customTitle}`;
        
        return {
          ...chapter,
          title: newTitle,
          updatedAt: new Date()
        };
      });

      // 更新小说数据
      const updatedNovels = novels.map(n => 
        n.id === novel.id 
          ? { ...n, chapters: renumberedChapters, updatedAt: new Date() }
          : n
      );

      // 更新状态和本地存储
      setNovels(updatedNovels);
      localStorage.setItem('novels', JSON.stringify(updatedNovels));
      
      // 清除选中状态
      if (selectedChapterId === chapterId) {
        setSelectedChapterId(null);
      }
      if (editingChapterId === chapterId) {
        handleCancelEdit();
      }
      
      toast.success('章节删除成功');
      console.info('章节删除并重新编号完成:', { novelId: novel.id, deletedChapterId: chapterId });
      
    } catch (error) {
      console.error('删除章节失败:', error);
      toast.error('删除章节失败');
    }
  };
  const handleMoveChapterUp = async (chapterId: string) => {
    try {
      const chapterIndex = novel.chapters.findIndex(c => c.id === chapterId);
      if (chapterIndex <= 0) {
        toast.error('章节已在最顶部');
        return;
      }

      // 创建新的章节数组，交换位置
      const newChapters = [...novel.chapters];
      [newChapters[chapterIndex], newChapters[chapterIndex - 1]] = 
      [newChapters[chapterIndex - 1], newChapters[chapterIndex]];
      
      // 重新编号所有章节
      const renumberedChapters = newChapters.map((chapter, index) => {
        const currentTitle = chapter.title;
        // 提取用户自定义标题部分
        const customTitleMatch = currentTitle.match(/^第\d+章\s*(.*)$/);
        const customTitle = customTitleMatch ? customTitleMatch[1] : currentTitle;
        const newTitle = `第${index + 1}章  ${customTitle}`;
        
        return {
          ...chapter,
          title: newTitle,
          updatedAt: new Date()
        };
      });

      // 更新小说数据
      const updatedNovels = novels.map(n => 
        n.id === novel.id 
          ? { ...n, chapters: renumberedChapters, updatedAt: new Date() }
          : n
      );

      // 更新状态和本地存储
      setNovels(updatedNovels);
      localStorage.setItem('novels', JSON.stringify(updatedNovels));
      
      toast.success('章节上移成功');
      console.info('章节上移并重新编号完成:', { novelId: novel.id, chapterId });
      
    } catch (error) {
      console.error('上移章节失败:', error);
      toast.error('上移章节失败');
    }
  };

  const handleMoveChapterDown = async (chapterId: string) => {
    try {
      const chapterIndex = novel.chapters.findIndex(c => c.id === chapterId);
      if (chapterIndex >= novel.chapters.length - 1) {
        toast.error('章节已在最底部');
        return;
      }

      // 创建新的章节数组，交换位置
      const newChapters = [...novel.chapters];
      [newChapters[chapterIndex], newChapters[chapterIndex + 1]] = 
      [newChapters[chapterIndex + 1], newChapters[chapterIndex]];
      
      // 重新编号所有章节
      const renumberedChapters = newChapters.map((chapter, index) => {
        const currentTitle = chapter.title;
        // 提取用户自定义标题部分
        const customTitleMatch = currentTitle.match(/^第\d+章\s*(.*)$/);
        const customTitle = customTitleMatch ? customTitleMatch[1] : currentTitle;
        const newTitle = `第${index + 1}章  ${customTitle}`;
        
        return {
          ...chapter,
          title: newTitle,
          updatedAt: new Date()
        };
      });

      // 更新小说数据
      const updatedNovels = novels.map(n => 
        n.id === novel.id 
          ? { ...n, chapters: renumberedChapters, updatedAt: new Date() }
          : n
      );

      // 更新状态和本地存储
      setNovels(updatedNovels);
      localStorage.setItem('novels', JSON.stringify(updatedNovels));
      
      toast.success('章节下移成功');
      console.info('章节下移并重新编号完成:', { novelId: novel.id, chapterId });
      
    } catch (error) {
      console.error('下移章节失败:', error);
      toast.error('下移章节失败');
    }
  };
  const handleAddChapter = async () => {
    if (!user) {
      toast.error('请先登录');
      return;
    }
    try {
      const chapterNumber = novel.chapters.length + 1;
      const defaultTitle = `第${chapterNumber}章  `;
      const newChapter = await addChapter(novel.id, defaultTitle, '');
      toast.success('章节创建成功');
      // 自动进入编辑模式
      setEditingChapterId(newChapter.id);
      setEditingTitle(newChapter.title);
      setEditingContent('');
      setOriginalTitle(newChapter.title);
      setOriginalContent('');
      setSelectedChapterId(null);
      // 初始化历史记录
      setHistory(['']);
      setHistoryIndex(0);
    } catch (error) {
      console.error('创建章节失败:', error);
      toast.error('创建章节失败');
    }
  };

  // 处理编辑章节标题
  const handleEditChapterTitle = (chapterId: string, currentTitle: string) => {
    setEditingChapterTitleId(chapterId);
    // 提取用户自定义的标题部分（去掉"第x章  "前缀）
    const chapterIndex = novel.chapters.findIndex(c => c.id === chapterId);
    const prefix = `第${chapterIndex + 1}章  `;
    const customTitle = currentTitle.startsWith(prefix) ? currentTitle.substring(prefix.length) : currentTitle;
    setTempChapterTitle(customTitle);
  };

  const handleSaveChapterTitle = async (chapterId: string) => {
    try {
      const chapter = novel.chapters.find(c => c.id === chapterId);
      if (chapter) {
        const chapterIndex = novel.chapters.findIndex(c => c.id === chapterId);
        const newTitle = `第${chapterIndex + 1}章  ${tempChapterTitle}`;
        await updateChapter(novel.id, chapterId, newTitle, chapter.content);
        toast.success('章节标题修改成功');
      }
      setEditingChapterTitleId(null);
      setTempChapterTitle('');
    } catch (error) {
      console.error('修改章节标题失败:', error);
      toast.error('修改章节标题失败');
    }
  };

  const handleCancelEditChapterTitle = () => {
    setEditingChapterTitleId(null);
    setTempChapterTitle('');
  };

  // 处理字体设置变化
  const handleFontSettingsChange = (newSettings: any) => {
    setFontSettings(newSettings);
    // 当字体设置变化时，如果正在编辑，重新格式化内容
    if (editingChapterId && editingContent) {
      const formattedContent = formatEditingContent(editingContent);
      setEditingContent(formattedContent);
    }
  };

  // 处理背景设置变化
  const handleBackgroundSettingsChange = (newSettings: any) => {
    setBackgroundSettings(newSettings);
  };

  // 处理一键排版
  const handleFormatContent = (formattedContent: string, options: any) => {
    if (editingChapterId) {
      setEditingContent(formattedContent);
      // 添加到历史记录
      setHistory(prev => [...prev.slice(0, historyIndex + 1), formattedContent]);
      setHistoryIndex(prev => prev + 1);
      toast.success('排版完成');
    } else if (selectedChapter) {
      // 如果是查看模式，应用格式后进入编辑模式
      setEditingChapterId(selectedChapter.id);
      setEditingTitle(selectedChapter.title);
      setEditingContent(formattedContent);
      setSelectedChapterId(null);
      // 初始化历史记录
      setHistory([formattedContent]);
      setHistoryIndex(0);
      toast.success('排版完成，已进入编辑模式');
    }
  };

  // 处理内容变化，自动添加段落缩进
  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setEditingContent(value);

    // 延迟初始化：首次编辑时才初始化历史记录
    if (history.length === 0) {
      setHistory([value]);
      setHistoryIndex(0);
    } else {
      const newHistory = history.slice(0, historyIndex + 1);
      newHistory.push(value);
      setHistory(newHistory);
      setHistoryIndex(newHistory.length - 1);
    }
  };

  // 格式化内容显示，为每个段落添加缩进和空行
  const formatContentForDisplay = (content: string) => {
    if (!content) return '请输入正文';
    let formattedContent = content;

    // 处理段落缩进：为每个非空行前面添加两个全角空格
    const lines = formattedContent.split('\n');
    const indentedLines = lines.map(line => {
      // 如果行不为空且不是以全角空格开头，则添加缩进
      if (line.trim() && !line.startsWith('　　')) {
        return '　　' + line.trim();
      }
      return line;
    });
    formattedContent = indentedLines.join('\n');

    // 如果开启了自动空行，在段落之间添加空行
    if (fontSettings.autoSpacing) {
      const paragraphs = formattedContent.split('\n').filter(line => line.trim());
      formattedContent = paragraphs.join('\n\n');
    }
    return formattedContent;
  };

  // 格式化编辑内容，确保段落缩进
  const formatEditingContent = (content: string) => {
    if (!content) return content;
    const lines = content.split('\n');
    return lines.map(line => {
      // 如果行不为空且不是以全角空格开头，则添加缩进
      if (line.trim() && !line.startsWith('　　')) {
        return '　　' + line.trim();
      }
      return line;
    }).join('\n');
  };

  // 获取当前显示的内容
  const getCurrentDisplayContent = () => {
    if (editingChapterId) {
      return editingContent;
    }
    if (selectedChapter) {
      return formatContentForDisplay(selectedChapter.content);
    }
    return '';
  };
  const getCurrentChapterTitle = () => {
    if (editingChapterId) {
      return editingTitle || '新章节';
    }
    if (selectedChapter) {
      return selectedChapter.title;
    }
    return '第1章';
  };
  const getCurrentChapterContent = () => {
    if (editingChapterId) {
      return editingContent;
    }
    if (selectedChapter) {
      return selectedChapter.content;
    }
    return '';
  };
  const wordCount = getCurrentChapterContent().length;

  // 获取背景颜色
  const getBackgroundColor = () => {
    const themeColors = {
      '海蓝灰': '#B0BEC5',
      '护眼绿': '#C5E1A5',
      '古典黄': '#F0E68C',
      '静逸蓝': '#BBDEFB',
      '浪漫粉': '#F8BBD9',
      '免费大气': '#FFCCCB',
      '白雪飞舞': '#F5F5F5',
      '绿水青山': '#C8E6C9'
    };
    const baseColor = themeColors[backgroundSettings.theme] || '#F5F5F5';

    // 深色模式时调整背景色
    if (backgroundSettings.darkMode) {
      return '#1a1a1a'; // 深色背景
    }
    return baseColor;
  };
  const getTextColor = () => {
    if (backgroundSettings.darkMode) {
      return '#e0e0e0'; // 深色模式下的浅色文字
    }
    const textColors = {
      '海蓝灰': '#37474F',
      '护眼绿': '#2E7D32',
      '古典黄': '#8B4513',
      '静逸蓝': '#1565C0',
      '浪漫粉': '#C2185B',
      '免费大气': '#B71C1C',
      '白雪飞舞': '#424242',
      '绿水青山': '#2E7D32'
    };
    return textColors[backgroundSettings.theme] || '#424242';
  };

  // 撤回功能
  const handleUndo = () => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      setEditingContent(history[newIndex]);
    }
  };

  // 前进功能
  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      setEditingContent(history[newIndex]);
    }
  };

  // 键盘快捷键
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // 编辑模式下的快捷键
      if (editingChapterId && (e.ctrlKey || e.metaKey)) {
        if (e.key === 'z' && !e.shiftKey) {
          e.preventDefault();
          handleUndo();
        } else if (e.key === 'y' || e.key === 'z' && e.shiftKey) {
          e.preventDefault();
          handleRedo();
        } else if (e.key === 's') {
          e.preventDefault();
          handleSaveEdit();
        } else if (e.key === 'h') {
          e.preventDefault();
          setSearchReplaceOpen(true);
        } else if (e.key === 'j') {
          e.preventDefault();
          setProofreadingOpen(true);
        }
      }

      // 全局快捷键
      if (e.ctrlKey || e.metaKey) {
        if (e.key === 'n' && !editingChapterId) {
          e.preventDefault();
          handleAddChapter();
        }
      }

      // ESC key to exit fullscreen or close dialogs
      if (e.key === 'Escape') {
        if (isFullscreen) {
          setIsFullscreen(false);
        } else if (searchReplaceOpen) {
          setSearchReplaceOpen(false);
        } else if (proofreadingOpen) {
          setProofreadingOpen(false);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [editingChapterId, historyIndex, history, isFullscreen, searchReplaceOpen, proofreadingOpen]);
  return <div className="h-screen flex flex-col" style={{
    backgroundColor: getBackgroundColor()
  }}>
      {/* 顶部工具栏 - 在全屏模式下隐藏 */}
      {!isFullscreen && <div className={`h-10 border-b flex items-center px-2 text-xs ${backgroundSettings.darkMode ? 'bg-gray-700/80 border-gray-600' : 'bg-gray-50/80 border-gray-200'}`}>
        <div className="flex items-center gap-3">
          {/* 返回按钮 */}
          <Button variant="ghost" size="sm" className="h-6 px-2 text-xs" onClick={handleBackToNovels}>
            <ArrowLeft className="w-3 h-3" />
          </Button>
          <Button variant="ghost" size="sm" className="h-6 px-2 text-xs" onClick={() => setFontSettingsOpen(true)}>
            <Type className="w-3 h-3 mr-1" />
            字体
          </Button>
          <Button variant="ghost" size="sm" className="h-6 px-2 text-xs" onClick={() => setBackgroundSettingsOpen(true)}>
            <Settings className="w-3 h-3 mr-1" />
            背景
          </Button>
          <Button variant="ghost" size="sm" className="h-6 px-1" onClick={handleUndo} disabled={!editingChapterId || historyIndex <= 0}>
            <Undo2 className="w-3 h-3" />
          </Button>
          <Button variant="ghost" size="sm" className="h-6 px-1" onClick={handleRedo} disabled={!editingChapterId || historyIndex >= history.length - 1}>
            <Redo2 className="w-3 h-3" />
          </Button>
          <FormatDialog trigger={<Button variant="ghost" size="sm" className="h-6 px-2 text-xs">
                <Wand2 className="w-3 h-3 mr-1" />
                一键排版
              </Button>} content={getCurrentChapterContent()} onFormat={handleFormatContent} disabled={!editingChapterId} />
          
          {/* 一键续写按钮组 */}
          <div className="flex items-center gap-1">
            <Button
              variant="default"
              size="default"
              className="h-8 px-4 text-sm font-medium shadow-md bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white border-0"
              onClick={() => {
                setConfigDrawerOpen(true);
              }}
              disabled={!editingChapterId || isContinueWriting}
              title={editingChapterId ? "一键续写" : "请先选择章节进行编辑"}
            >
              <Sparkles className="w-4 h-4 mr-2" />
              一键续写
            </Button>
            
            {/* 最小化后的恢复按钮 */}
            {isContinueMinimized && (
              <Button
                variant="default"
                size="sm"
                className="h-6 px-2 text-xs animate-pulse bg-primary/90 hover:bg-primary shadow-md"
                onClick={() => {
                  setContinueDialogOpen(true);
                  restoreContinueDialog();
                }}
                title="恢复续写对话框"
              >
                <Sparkles className="w-3 h-3 mr-1" />
                {isContinueWriting ? (
                  <>
                    <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                    生成中
                  </>
                ) : (
                  continueProgress.status === 'success' ? '查看结果' : '继续续写'
                )}
              </Button>
            )}
          </div>
          
          <Button
            variant="ghost" 
            size="sm" 
            className="h-6 px-2 text-xs" 
            onClick={() => setProofreadingOpen(true)}
            disabled={!editingChapterId}
            title={editingChapterId ? "智能校对" : "请先选择章节进行编辑"}
          >
            <Check className="w-3 h-3 mr-1" />
            智能校对
          </Button>
        </div>
        
        <div className="ml-auto flex items-center gap-3">
          <Button variant="ghost" size="sm" className="h-6 px-2 text-xs" onClick={() => setSearchReplaceOpen(true)} disabled={!selectedChapterId && !editingChapterId} title={selectedChapterId || editingChapterId ? "查找替换 (Ctrl+H)" : "请先选择章节"}>
            <SearchIcon className="w-3 h-3 mr-1" />
            查找替换
          </Button>
        </div>
        </div>}

      {/* 主要内容区域 */}
      <div className="flex-1 flex overflow-hidden">
        {/* 左侧边栏 - 在全屏模式下隐藏 */}
        {!isFullscreen && <div className={`w-64 border-r flex flex-col h-full ${backgroundSettings.darkMode ? 'bg-gray-700/50 border-gray-600' : 'bg-gray-50/70 border-gray-200'}`}>
          {/* 搜索和按钮区 */}
          <div className="p-3 border-b space-y-2">
            <div className="relative">
              
              
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="h-7 text-xs flex-1" onClick={handleAddChapter}>
                新建章
              </Button>
              <Button variant="outline" size="sm" className="h-7 w-7 p-0" title="设置 API Key">
                <Key className="w-3 h-3" />
              </Button>
            </div>
          </div>

          {/* 章节树 */}
          <div className="flex-1 overflow-hidden">
            <div className="p-2">
              {/* 智囊 */}
              

              {/* 已定稿 */}
              

              {/* 作品相关 */}
              <div className="mt-2">
                
                
                {/* 章节列表 */}
                <div className="ml-4 mt-1">
                  
                  
                  {/* 第二卷 收缩记忆 */}
                  <div className="mt-2">
                    
                    <div className="ml-4 space-y-1">
                      {novel.chapters.map((chapter, index) => (
                        <div key={chapter.id} className={`group flex items-center justify-between py-1 px-2 text-xs rounded ${selectedChapterId === chapter.id ? 'bg-blue-100 text-blue-800' : editingChapterId === chapter.id ? 'bg-yellow-100 text-yellow-800' : 'text-gray-600 hover:bg-gray-100'}`}>
                          {editingChapterTitleId === chapter.id ? (
                            <div className="flex items-center gap-2 flex-1">
                              <span className="text-gray-500">第{index + 1}章  </span>
                              <Input
                                value={tempChapterTitle}
                                onChange={(e) => setTempChapterTitle(e.target.value)}
                                className="h-6 text-xs flex-1"
                                placeholder="章节标题"
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    handleSaveChapterTitle(chapter.id);
                                  } else if (e.key === 'Escape') {
                                    handleCancelEditChapterTitle();
                                  }
                                }}
                                autoFocus
                              />
                              <Button size="sm" variant="ghost" className="h-5 w-5 p-0" onClick={() => handleSaveChapterTitle(chapter.id)}>
                                <Save className="w-3 h-3" />
                              </Button>
                              <Button size="sm" variant="ghost" className="h-5 w-5 p-0" onClick={handleCancelEditChapterTitle}>
                                <X className="w-3 h-3" />
                              </Button>
                            </div>
                          ) : (
                            <>
                              <span className="cursor-pointer flex-1" onClick={() => handleSelectChapter(chapter.id)}>
                                {chapter.title}
                              </span>
                              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100">
                                <Button size="sm" variant="ghost" className="h-5 w-5 p-0" onClick={(e) => {
                                  e.stopPropagation();
                                  handleActionWithSaveBuffer(() => handleMoveChapterUp(chapter.id));
                                }} disabled={index === 0 || isSaving} title="上移">
                                  <ChevronUp className="w-3 h-3" />
                                </Button>
                                <Button size="sm" variant="ghost" className="h-5 w-5 p-0" onClick={(e) => {
                                  e.stopPropagation();
                                  handleActionWithSaveBuffer(() => handleMoveChapterDown(chapter.id));
                                }} disabled={index === novel.chapters.length - 1 || isSaving} title="下移">
                                  <ChevronDownIcon className="w-3 h-3" />
                                </Button>
                                <Button size="sm" variant="ghost" className="h-5 w-5 p-0" onClick={(e) => {
                                  e.stopPropagation();
                                  handleActionWithSaveBuffer(() => handleEditChapterTitle(chapter.id, chapter.title));
                                }} disabled={isSaving} title="编辑标题">
                                  <Edit className="w-3 h-3" />
                                </Button>
                                <Button size="sm" variant="ghost" className="h-5 w-5 p-0" onClick={(e) => {
                                  e.stopPropagation();
                                  handleActionWithSaveBuffer(() => handleDeleteChapter(chapter.id));
                                }} disabled={isSaving} title="删除章节">
                                  <Trash2 className="w-3 h-3" />
                                </Button>
                              </div>
                            </>
                          )}
                        </div>
                      ))}
                      {novel.chapters.length === 0 && <div className="py-1 px-2 text-xs text-gray-400">暂无章节</div>}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          </div>}

        {/* 中间编辑区域 */}
        <div className="flex-1 flex my-4 gap-4">
          {/* 正文区域 */}
          <div className="flex-1 mx-8" style={{
          backgroundColor: getBackgroundColor()
        }}>
            
            {/* 章节标题栏 - 在全屏模式下隐藏 */}
            {!isFullscreen && <div className="h-12 border-b flex items-center justify-between px-4" style={{
            backgroundColor: getBackgroundColor(),
            borderColor: backgroundSettings.darkMode ? '#374151' : '#e5e7eb'
          }}>
                <h1 className="text-xl font-semibold" style={{
              color: fontSettings.textColor
            }}>{getCurrentChapterTitle()}</h1>
                <div className="flex items-center gap-2">
                  {isSaving && (
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <div className="w-3 h-3 border border-current border-t-transparent rounded-full animate-spin" />
                      正在保存...
                    </div>
                  )}
                  {editingChapterId && (
                    <Button size="sm" variant="default" onClick={handleSaveEdit}>
                      <Save className="w-4 h-4 mr-1" />
                      保存
                    </Button>
                  )}
                </div>
              </div>}

            {/* 编辑内容区 */}
            <div className={`flex-1 flex justify-center ${isFullscreen ? 'fixed inset-0 z-50' : ''}`} style={{
            backgroundColor: getBackgroundColor(),
            height: isFullscreen ? '100%' : 'calc(100% - 32px)' // 减去底部状态栏高度
          }}>
              {editingChapterId ? <div className="w-2/3 h-full overflow-auto" style={{
              padding: isFullscreen ? '60px 40px' : '20px 40px 20px 40px'
            }}>
                  <Textarea value={editingContent} onChange={handleContentChange} placeholder="　　请输入正文" className="w-full h-full resize-none border-0 focus-visible:ring-0 p-0 bg-transparent focus:outline-none" style={{
                fontFamily: fontSettings.fontFamily,
                fontSize: `${fontSettings.fontSize}px`,
                lineHeight: fontSettings.lineHeight,
                fontWeight: fontSettings.fontWeight ? 'bold' : 'normal',
                color: fontSettings.textColor,
                whiteSpace: 'pre-wrap',
                minHeight: '100%',
                outline: 'none',
                border: 'none',
                boxShadow: 'none',
                paddingBottom: isFullscreen ? 'calc(100vh - 120px)' : 'calc(100vh - 200px)'
              }} onKeyDown={e => {
                // 当按下回车时，自动添加段落缩进
                if (e.key === 'Enter') {
                  e.preventDefault();
                  const textarea = e.target as HTMLTextAreaElement;
                  const start = textarea.selectionStart;
                  const end = textarea.selectionEnd;
                  const newValue = editingContent.substring(0, start) + (fontSettings.autoSpacing ? '\n\n　　' : '\n　　') + editingContent.substring(end);
                  setEditingContent(newValue);
                  // 设置光标位置
                  setTimeout(() => {
                    textarea.setSelectionRange(start + (fontSettings.autoSpacing ? 4 : 3), start + (fontSettings.autoSpacing ? 4 : 3));
                  }, 0);
                }
              }} />
                  {/* 全屏模式下的浮动工具栏 */}
                  {isFullscreen && <div className="fixed top-4 right-4 bg-white/90 backdrop-blur-sm rounded-lg shadow-lg p-2 flex gap-2">
                      <Button size="sm" onClick={handleSaveEdit} className="text-xs">
                        <Save className="w-3 h-3 mr-1" />
                        保存
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setIsFullscreen(false)} className="text-xs">
                        <X className="w-3 h-3" />
                        退出全屏
                      </Button>
                    </div>}
                </div> : selectedChapter ? <div className="h-full w-full" style={{
              maxWidth: isFullscreen ? 'none' : `${fontSettings.lineWidth}px`,
              margin: isFullscreen ? '0 auto' : '0',
              padding: isFullscreen ? '60px 15%' : '20px'
            }}>
                  <div className="whitespace-pre-wrap cursor-text min-h-full" style={{
                fontFamily: fontSettings.fontFamily,
                fontSize: `${fontSettings.fontSize}px`,
                lineHeight: fontSettings.lineHeight,
                fontWeight: fontSettings.fontWeight ? 'bold' : 'normal',
                color: fontSettings.textColor,
                paddingBottom: isFullscreen ? 'calc(100vh - 120px)' : 'calc(100vh - 200px)'
              }}>
                    {getCurrentDisplayContent()}
                  </div>
                </div> : <div className="h-full w-full flex items-center justify-center" style={{
              padding: isFullscreen ? '60px 15%' : '20px'
            }}>
                  <div className="text-center text-muted-foreground">
                    <p className="mb-4">请选择或新建章节开始写作</p>
                    <Button onClick={handleAddChapter} variant="outline">
                      <Plus className="w-4 h-4 mr-2" />
                      新建章节
                    </Button>
                  </div>
                </div>}
            </div>

          </div>
          
          {/* 右侧面板 */}
          {!isFullscreen && <div className={`w-16 flex flex-col gap-2 py-4 px-2 h-full border-l ${backgroundSettings.darkMode ? 'bg-gray-700/50 border-gray-600' : 'bg-gray-50/70 border-gray-200'}`}>
              {/* 所有按钮合在一起 */}
              <div className="flex flex-col space-y-2">
                <div className="flex flex-col items-center space-y-1">
                  <Button variant="outline" onClick={() => setProofreadingOpen(true)} className="h-8 w-8 p-0" title="校对" disabled={!selectedChapterId && !editingChapterId}>
                    <CheckCircle className="w-4 h-4" />
                  </Button>
                  <span className="text-xs text-muted-foreground">校对</span>
                </div>
                
                <OutlinePanel novelId={novel.id} />
                <DetailedOutlinePanel novelId={novel.id} />
                <ChapterOutlinePanel novelId={novel.id} />
                <MaterialPanel novelId={novel.id} />
                <SummaryPanel novelId={novel.id} currentChapterId={selectedChapterId || editingChapterId || undefined} />
                <ImitationPanel novelId={novel.id} currentChapterId={selectedChapterId || editingChapterId || undefined} />
                <PolishPanel novelId={novel.id} currentChapterId={selectedChapterId || editingChapterId || undefined} chapterContent={editingChapterId ? editingContent : selectedChapter?.content || ''} onUpdateContent={newContent => {
              if (editingChapterId) {
                setEditingContent(newContent);
                // 添加到历史记录
                if (history[historyIndex] !== newContent) {
                  const newHistory = history.slice(0, historyIndex + 1);
                  newHistory.push(newContent);
                  setHistory(newHistory);
                  setHistoryIndex(newHistory.length - 1);
                }
              } else if (selectedChapter) {
                // 如果是查看模式，直接更新章节内容
                updateChapter(novel.id, selectedChapter.id, selectedChapter.title, newContent);
              }
            }} />
              </div>
            </div>}
        </div>
      </div>

      {/* 底部状态栏 - 固定在页面底部 */}
      {!isFullscreen && <div className={`fixed bottom-0 left-0 right-0 h-8 border-t flex items-center justify-between px-4 text-xs ${backgroundSettings.darkMode ? 'bg-gray-700/80 border-gray-600 text-gray-300' : 'bg-gray-50/80 border-gray-200 text-gray-600'}`}>
          <div className="flex items-center gap-6">
            <span>计划：6400字</span>
            <span>已创作：<span className="font-medium">{wordCount}</span>字</span>
            <span>剩余：<span className="font-medium">{Math.max(0, 6400 - wordCount)}</span>字</span>
          </div>
          
          {/* 快捷键提示 */}
          <div className="text-xs text-muted-foreground">
            快捷键: Ctrl+H 查找替换 | Ctrl+J 校对 | Ctrl+S 保存 | Ctrl+N 新建章节
          </div>
        </div>}

      {/* 字体和背景设置小窗口 */}
      <FontSettingsDialog open={fontSettingsOpen} onOpenChange={setFontSettingsOpen} onSettingsChange={handleFontSettingsChange} />

      <BackgroundSettingsDialog open={backgroundSettingsOpen} onOpenChange={setBackgroundSettingsOpen} onSettingsChange={handleBackgroundSettingsChange} />

      {/* 查找替换对话框 */}
      <SearchReplaceDialog open={searchReplaceOpen} onOpenChange={setSearchReplaceOpen} currentChapter={editingChapterId ? {
      id: editingChapterId,
      title: editingTitle,
      content: editingContent
    } : selectedChapter ? {
      id: selectedChapter.id,
      title: selectedChapter.title,
      content: selectedChapter.content
    } : null} allChapters={novel.chapters.map(chapter => ({
      id: chapter.id,
      title: chapter.title,
      content: chapter.content
    }))} onContentChange={(chapterId, newContent) => {
      if (chapterId === editingChapterId) {
        // 如果是当前编辑的章节，更新编辑内容
        setEditingContent(newContent);
        // 添加到历史记录
        setHistory(prev => [...prev.slice(0, historyIndex + 1), newContent]);
        setHistoryIndex(prev => prev + 1);
      } else {
        // 如果是其他章节，直接更新章节内容
        updateChapter(novel.id, chapterId, novel.chapters.find(c => c.id === chapterId)?.title || '', newContent);
      }
    }} disabled={!editingChapterId} />

      {/* 校对对话框 */}
      <ProofreadingDialog open={proofreadingOpen} onOpenChange={setProofreadingOpen} content={editingChapterId ? editingContent : selectedChapter?.content || ''} onContentChange={newContent => {
      if (editingChapterId) {
        setEditingContent(newContent);
        // 添加到历史记录
        setHistory(prev => [...prev.slice(0, historyIndex + 1), newContent]);
        setHistoryIndex(prev => prev + 1);
      } else if (selectedChapter) {
        // 如果是查看模式，直接更新章节内容
        updateChapter(novel.id, selectedChapter.id, selectedChapter.title, newContent);
      }
    }} disabled={!editingChapterId && !selectedChapter} />

      {/* 一键续写对话框 */}
      {!isContinueMinimized && (
        <OneClickContinueDialog
          open={continueDialogOpen}
          onOpenChange={setContinueDialogOpen}
          isGenerating={isContinueWriting}
          generatedContent={continueContent}
          progress={continueProgress}
          onStartGeneration={handleStartContinueWriting}
          onSaveToChapter={handleSaveContinueContent}
          onRegenerate={handleRegenerateContinue}
          onOpenConfig={() => setConfigDrawerOpen(true)}
          isMaximized={isContinueMaximized}
          onToggleMaximize={toggleContinueMaximize}
          onMinimize={minimizeContinueDialog}
        />
      )}

      {/* 配置侧边抽屉 */}
      <GenerationConfigDrawer
        open={configDrawerOpen}
        onOpenChange={setConfigDrawerOpen}
        settings={continueSettings}
        onSettingsChange={updateContinueSettings}
      />

      {/* 智能校对对话框 */}
      <ProofreadingDialog
        open={proofreadingOpen}
        onOpenChange={setProofreadingOpen}
        content={editingContent || selectedChapter?.content || ''}
        onContentChange={(newContent) => {
          if (editingChapterId) {
            setEditingContent(newContent);
            // 添加到历史记录
            setHistory(prevHistory => [...prevHistory.slice(0, historyIndex + 1), newContent]);
            setHistoryIndex(prev => prev + 1);
          }
        }}
        disabled={!editingChapterId}
      />
    </div>;
};
export default NovelDetail;