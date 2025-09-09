import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import FontSettingsDialog from '@/components/novel/FontSettingsDialog';
import BackgroundSettingsDialog from '@/components/novel/BackgroundSettingsDialog';
import {
  Search,
  Type,
  Brain,
  Undo2,
  Redo2,
  Wand2,
  Plus,
  Maximize,
  BookOpen,
  Search as SearchIcon,
  User,
  Palette,
  History,
  Send,
  ChevronDown,
  FileText,
  Edit3,
  Save,
  X
} from 'lucide-react';
import { useNovel } from '@/contexts/NovelContext';
import { useAuth } from '@/hooks/useAuth';

const NovelDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { novels, updateChapter, deleteChapter, moveChapterUp, moveChapterDown, addChapter } = useNovel();
  const { user } = useAuth();
  
  const [selectedChapterId, setSelectedChapterId] = useState<string | null>(null);
  const [editingChapterId, setEditingChapterId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [editingContent, setEditingContent] = useState('');
  
  // 历史记录管理
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [fontSettingsOpen, setFontSettingsOpen] = useState(false);
  const [backgroundSettingsOpen, setBackgroundSettingsOpen] = useState(false);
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
      theme: '海蓝灰',
      lineStyle: '无'
    };
  });
  const [isFullscreen, setIsFullscreen] = useState(false);
  
  // 获取当前小说
  const novel = novels.find(n => n.id === id);

  const handleBackToNovels = () => {
    navigate('/v2/novels');
  };

  // 如果小说不存在，显示错误信息
  if (!novel) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">小说不存在</h1>
          <p className="text-muted-foreground mb-4">您访问的小说可能已被删除或不存在。</p>
          <Button onClick={handleBackToNovels}>
            返回小说库
          </Button>
        </div>
      </div>
    );
  }

  const selectedChapter = selectedChapterId ? novel.chapters.find(c => c.id === selectedChapterId) : null;

  const handleSelectChapter = (chapterId: string) => {
    if (editingChapterId) {
      toast.error('请先保存当前编辑的章节');
      return;
    }
    setSelectedChapterId(chapterId);
  };

  const handleEditChapter = (chapterId: string, title: string, content: string) => {
    setEditingChapterId(chapterId);
    setEditingTitle(title);
    setEditingContent(content);
    setSelectedChapterId(null);
    // 初始化历史记录
    setHistory([content]);
    setHistoryIndex(0);
  };

  const handleSaveEdit = async () => {
    if (!editingChapterId || !editingTitle.trim()) {
      toast.error('章节标题不能为空');
      return;
    }

    try {
      // 保存时格式化内容
      const formattedContent = formatContentForSave(editingContent);
      await updateChapter(novel.id, editingChapterId, editingTitle, formattedContent);
      // 保存后切换到查看模式
      setSelectedChapterId(editingChapterId);
      setEditingChapterId(null);
      setEditingTitle('');
      setEditingContent('');
      toast.success('章节保存成功');
    } catch (error) {
      console.error('保存章节失败:', error);
      toast.error('保存章节失败');
    }
  };

  // 格式化保存内容
  const formatContentForSave = (content: string) => {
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
  };

  const handleCancelEdit = () => {
    setEditingChapterId(null);
    setEditingTitle('');
    setEditingContent('');
    setHistory([]);
    setHistoryIndex(-1);
  };

  const handleDeleteChapter = async (chapterId: string) => {
    if (!confirm('确定要删除这个章节吗？')) return;
    
    try {
      await deleteChapter(novel.id, chapterId);
      if (selectedChapterId === chapterId) {
        setSelectedChapterId(null);
      }
      if (editingChapterId === chapterId) {
        handleCancelEdit();
      }
      toast.success('章节删除成功');
    } catch (error) {
      console.error('删除章节失败:', error);
      toast.error('删除章节失败');
    }
  };

  const handleMoveChapterUp = async (chapterId: string) => {
    try {
      await moveChapterUp(novel.id, chapterId);
      toast.success('章节上移成功');
    } catch (error) {
      console.error('上移章节失败:', error);
      toast.error('上移章节失败');
    }
  };

  const handleMoveChapterDown = async (chapterId: string) => {
    try {
      await moveChapterDown(novel.id, chapterId);
      toast.success('章节下移成功');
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
      const defaultTitle = `第${chapterNumber}章`;
      const newChapter = await addChapter(novel.id, defaultTitle, '');
      toast.success('章节创建成功');
      // 自动进入编辑模式
      setEditingChapterId(newChapter.id);
      setEditingTitle(newChapter.title);
      setEditingContent('');
      setSelectedChapterId(null);
      // 初始化历史记录
      setHistory(['']);
      setHistoryIndex(0);
    } catch (error) {
      console.error('创建章节失败:', error);
      toast.error('创建章节失败');
    }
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

  // 处理内容变化，自动添加段落缩进
  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    let value = e.target.value;
    setEditingContent(value);
    
    // 记录到历史记录
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(value);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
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

  // 获取背景网格线 - 精确实现文字下方的线条
  const getBackgroundLines = () => {
    if (backgroundSettings.lineStyle === '无') return 'none';
    
    const fontSize = fontSettings.fontSize;
    const lineHeight = fontSettings.lineHeight;
    const actualLineHeight = fontSize * lineHeight; // 计算实际行高像素值
    
    const lineColor = backgroundSettings.darkMode ? '#666666' : '#d1d5db';
    
    if (backgroundSettings.lineStyle === '实线') {
      // 简单的实线，在每行文字下方
      return `repeating-linear-gradient(
        to bottom,
        transparent 0px,
        transparent ${actualLineHeight - 1}px,
        ${lineColor} ${actualLineHeight - 1}px,
        ${lineColor} ${actualLineHeight}px
      )`;
    }
    
    if (backgroundSettings.lineStyle === '虚线') {
      // 真正的虚线效果：在每行下方画虚线
      return `repeating-linear-gradient(
        to bottom,
        transparent 0px,
        transparent ${actualLineHeight - 1}px,
        transparent ${actualLineHeight - 1}px,
        transparent ${actualLineHeight}px
      ), repeating-linear-gradient(
        to right,
        ${lineColor} 0px,
        ${lineColor} 4px,
        transparent 4px,
        transparent 8px
      )`;
    }
    
    return 'none';
  };

  // 获取背景位置 - 确保虚线在正确位置
  const getBackgroundPosition = () => {
    if (backgroundSettings.lineStyle === '无') return '0 0';
    
    const fontSize = fontSettings.fontSize;
    const lineHeight = fontSettings.lineHeight;
    const actualLineHeight = fontSize * lineHeight;
    
    if (backgroundSettings.lineStyle === '虚线') {
      return `0 ${actualLineHeight - 1}px, 0 ${actualLineHeight - 1}px`;
    }
    
    return '0 0';
  };

  // 获取背景尺寸
  const getBackgroundSize = () => {
    if (backgroundSettings.lineStyle === '无') return 'auto';
    
    const fontSize = fontSettings.fontSize;
    const lineHeight = fontSettings.lineHeight;
    const actualLineHeight = fontSize * lineHeight;
    
    if (backgroundSettings.lineStyle === '虚线') {
      return `8px 1px, 100% ${actualLineHeight}px`;
    }
    
    return `100% ${actualLineHeight}px`;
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
      if (editingChapterId && (e.ctrlKey || e.metaKey)) {
        if (e.key === 'z' && !e.shiftKey) {
          e.preventDefault();
          handleUndo();
        } else if ((e.key === 'y') || (e.key === 'z' && e.shiftKey)) {
          e.preventDefault();
          handleRedo();
        }
      }
      
      // ESC key to exit fullscreen
      if (e.key === 'Escape' && isFullscreen) {
        setIsFullscreen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [editingChapterId, historyIndex, history, isFullscreen]);

  return (
    <div className={`h-screen flex flex-col ${backgroundSettings.darkMode ? 'bg-gray-900' : 'bg-white'}`}>
      {/* 顶部工具栏 - 在全屏模式下隐藏 */}
      {!isFullscreen && (
        <div className={`h-10 border-b flex items-center px-2 text-xs ${
          backgroundSettings.darkMode ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-200'
        }`}>
        <div className="flex items-center gap-3">
          <Button 
            variant="ghost" 
            size="sm" 
            className="h-6 px-2 text-xs"
            onClick={() => setFontSettingsOpen(true)}
          >
            <Type className="w-3 h-3 mr-1" />
            字体
          </Button>
          <Button 
            variant="ghost" 
            size="sm" 
            className="h-6 px-2 text-xs"
            onClick={() => setBackgroundSettingsOpen(true)}
          >
            <Brain className="w-3 h-3 mr-1" />
            背景
          </Button>
          <Button 
            variant="ghost" 
            size="sm" 
            className="h-6 px-1"
            onClick={handleUndo}
            disabled={!editingChapterId || historyIndex <= 0}
          >
            <Undo2 className="w-3 h-3" />
          </Button>
          <Button 
            variant="ghost" 
            size="sm" 
            className="h-6 px-1"
            onClick={handleRedo}
            disabled={!editingChapterId || historyIndex >= history.length - 1}
          >
            <Redo2 className="w-3 h-3" />
          </Button>
          <Button variant="ghost" size="sm" className="h-6 px-2 text-xs">
            <Wand2 className="w-3 h-3 mr-1" />
            AI一键排版
          </Button>
          <Button variant="ghost" size="sm" className="h-6 px-2 text-xs">
            <Plus className="w-3 h-3 mr-1" />
            插入
          </Button>
        </div>
        
        <div className="ml-auto flex items-center gap-3">
          <Button 
            variant="ghost" 
            size="sm" 
            className="h-6 px-2 text-xs"
            onClick={() => setIsFullscreen(!isFullscreen)}
          >
            <Maximize className="w-3 h-3 mr-1" />
            全屏
          </Button>
          <Button variant="ghost" size="sm" className="h-6 px-2 text-xs">
            <BookOpen className="w-3 h-3 mr-1" />
            阅读
          </Button>
          <Button variant="ghost" size="sm" className="h-6 px-2 text-xs">
            <SearchIcon className="w-3 h-3 mr-1" />
            查找替换
          </Button>
          <Button variant="ghost" size="sm" className="h-6 px-2 text-xs">
            <User className="w-3 h-3 mr-1" />
            取名
          </Button>
          <Button variant="ghost" size="sm" className="h-6 px-2 text-xs">
            <Palette className="w-3 h-3 mr-1" />
            画师
          </Button>
          <Button variant="ghost" size="sm" className="h-6 px-2 text-xs">
            <History className="w-3 h-3 mr-1" />
            历史
          </Button>
          <Button variant="ghost" size="sm" className="h-6 px-2 text-xs bg-blue-500 text-white hover:bg-blue-600">
            发布
          </Button>
        </div>
        </div>
      )}

      {/* 主要内容区域 */}
      <div className="flex-1 flex">
        {/* 左侧边栏 - 在全屏模式下隐藏 */}
        {!isFullscreen && (
          <div className={`w-64 border-r flex flex-col ${
            backgroundSettings.darkMode ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-200'
          }`}>
          {/* 搜索和按钮区 */}
          <div className="p-3 border-b space-y-2">
            <div className="relative">
              <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 w-3 h-3 text-gray-400" />
              <Input 
                placeholder="全书" 
                className="h-7 pl-7 text-xs bg-white"
              />
            </div>
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                size="sm" 
                className="h-7 text-xs flex-1"
                onClick={handleAddChapter}
              >
                新建章
              </Button>
              <Button variant="outline" size="sm" className="h-7 text-xs flex-1">
                新建卷
              </Button>
            </div>
          </div>

          {/* 章节树 */}
          <div className="flex-1 overflow-hidden">
            <div className="p-2">
              {/* 智囊 */}
              <div className="flex items-center gap-1 py-1 px-2 text-xs text-gray-600 hover:bg-gray-100 rounded cursor-pointer">
                <Brain className="w-3 h-3" />
                <span>智囊</span>
                <ChevronDown className="w-3 h-3 ml-auto" />
              </div>

              {/* 已定稿 */}
              <div className="flex items-center gap-1 py-1 px-2 text-xs text-gray-600 hover:bg-gray-100 rounded cursor-pointer">
                <FileText className="w-3 h-3" />
                <span>已定稿</span>
                <ChevronDown className="w-3 h-3 ml-auto" />
              </div>

              {/* 作品相关 */}
              <div className="mt-2">
                <div className="flex items-center gap-1 py-1 px-2 text-xs text-gray-600 hover:bg-gray-100 rounded cursor-pointer">
                  <ChevronDown className="w-3 h-3" />
                  <span>作品相关</span>
                  <span className="text-gray-400 text-xs ml-auto">1章节</span>
                </div>
                
                {/* 章节列表 */}
                <div className="ml-4 mt-1">
                  <div className="py-1 px-2 text-xs text-gray-600 hover:bg-gray-100 rounded cursor-pointer">第1章</div>
                  
                  {/* 第二卷 收缩记忆 */}
                  <div className="mt-2">
                    <div className="flex items-center gap-1 py-1 px-2 text-xs text-gray-600 hover:bg-gray-100 rounded cursor-pointer">
                      <ChevronDown className="w-3 h-3" />
                      <span>第二卷 收缩记忆</span>
                      <span className="text-gray-400 text-xs ml-auto">1章节</span>
                    </div>
                    <div className="ml-4 space-y-1">
                      {novel.chapters.map((chapter, index) => (
                        <div
                          key={chapter.id}
                          className={`flex items-center justify-between py-1 px-2 text-xs rounded cursor-pointer ${
                            selectedChapterId === chapter.id
                              ? 'bg-blue-100 text-blue-800'
                              : editingChapterId === chapter.id
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'text-gray-600 hover:bg-gray-100'
                          }`}
                          onClick={() => handleSelectChapter(chapter.id)}
                        >
                          <span>{chapter.title}</span>
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100">
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-4 w-4 p-0"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleEditChapter(chapter.id, chapter.title, chapter.content);
                              }}
                            >
                              <Edit3 className="w-2 h-2" />
                            </Button>
                          </div>
                        </div>
                      ))}
                      {novel.chapters.length === 0 && (
                        <div className="py-1 px-2 text-xs text-gray-400">暂无章节</div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          </div>
        )}

        {/* 右侧编辑区域 */}
        <div className="flex-1 flex flex-col">
          {/* 章节标题栏 - 在全屏模式下隐藏 */}
          {!isFullscreen && (
            <div className={`h-12 border-b flex items-center justify-between px-4 ${
              backgroundSettings.darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
            }`}>
              <h1 className={`text-lg font-medium ${
                backgroundSettings.darkMode ? 'text-gray-200' : 'text-gray-900'
              }`}>{getCurrentChapterTitle()}</h1>
              {editingChapterId && (
                <div className="flex gap-2">
                  <Button size="sm" onClick={handleSaveEdit}>
                    <Save className="w-3 h-3 mr-1" />
                    保存
                  </Button>
                  <Button size="sm" variant="ghost" onClick={handleCancelEdit}>
                    <X className="w-3 h-3" />
                  </Button>
                </div>
              )}
            </div>
          )}

          {/* 编辑内容区 */}
          <div 
            className={`flex-1 ${isFullscreen ? 'fixed inset-0 z-50' : ''}`}
            style={{
              backgroundColor: getBackgroundColor(),
              backgroundImage: getBackgroundLines(),
              backgroundSize: getBackgroundSize(),
              backgroundPosition: getBackgroundPosition(),
              backgroundRepeat: 'repeat',
              backgroundAttachment: 'local'
            }}
          >
            {editingChapterId ? (
              <div className="h-full w-full p-0" style={{ 
                maxWidth: 'none',
                margin: '0',
                padding: isFullscreen ? '60px 15%' : '20px'
              }}>
                <Textarea
                  value={editingContent}
                  onChange={handleContentChange}
                  placeholder="　　请输入正文"
                  className="w-full h-full resize-none border-0 focus-visible:ring-0 p-0 bg-transparent"
                  style={{
                    fontFamily: fontSettings.fontFamily,
                    fontSize: `${fontSettings.fontSize}px`,
                    lineHeight: fontSettings.lineHeight,
                    fontWeight: fontSettings.fontWeight ? 'bold' : 'normal',
                    color: getTextColor(),
                    whiteSpace: 'pre-wrap',
                    minHeight: '100%',
                    outline: 'none'
                  }}
                  onKeyDown={(e) => {
                    // 当按下回车时，自动添加段落缩进
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      const textarea = e.target as HTMLTextAreaElement;
                      const start = textarea.selectionStart;
                      const end = textarea.selectionEnd;
                      const newValue = editingContent.substring(0, start) + 
                        (fontSettings.autoSpacing ? '\n\n　　' : '\n　　') + 
                        editingContent.substring(end);
                      setEditingContent(newValue);
                      // 设置光标位置
                      setTimeout(() => {
                        textarea.setSelectionRange(
                          start + (fontSettings.autoSpacing ? 4 : 3), 
                          start + (fontSettings.autoSpacing ? 4 : 3)
                        );
                      }, 0);
                    }
                  }}
                />
                {/* 全屏模式下的浮动工具栏 */}
                {isFullscreen && (
                  <div className="fixed top-4 right-4 bg-white/90 backdrop-blur-sm rounded-lg shadow-lg p-2 flex gap-2">
                    <Button 
                      size="sm" 
                      onClick={handleSaveEdit}
                      className="text-xs"
                    >
                      <Save className="w-3 h-3 mr-1" />
                      保存
                    </Button>
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      onClick={() => setIsFullscreen(false)}
                      className="text-xs"
                    >
                      <X className="w-3 h-3" />
                      退出全屏
                    </Button>
                  </div>
                )}
              </div>
            ) : selectedChapter ? (
              <div className="h-full w-full" style={{ 
                maxWidth: isFullscreen ? 'none' : `${fontSettings.lineWidth}px`,
                margin: isFullscreen ? '0 auto' : '0',
                padding: isFullscreen ? '60px 15%' : '20px'
              }}>
                <div 
                  className="whitespace-pre-wrap cursor-text min-h-full"
                  style={{
                    fontFamily: fontSettings.fontFamily,
                    fontSize: `${fontSettings.fontSize}px`,
                    lineHeight: fontSettings.lineHeight,
                    fontWeight: fontSettings.fontWeight ? 'bold' : 'normal',
                    color: getTextColor()
                  }}
                  onClick={() => handleEditChapter(selectedChapter.id, selectedChapter.title, selectedChapter.content)}
                >
                  {getCurrentDisplayContent()}
                </div>
              </div>
            ) : (
              <div className="h-full w-full flex items-start justify-start pt-4" style={{
                padding: isFullscreen ? '60px 15%' : '20px'
              }}>
                <div 
                  className="text-lg cursor-text p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-gray-400 transition-colors"
                  style={{
                    fontFamily: fontSettings.fontFamily,
                    fontSize: `${fontSettings.fontSize}px`,
                    color: fontSettings.textColor
                  }}
                  onClick={handleAddChapter}
                >
                  点击创建第一个章节开始写作
                </div>
              </div>
            )}
          </div>

          {/* 底部状态栏 - 在全屏模式下隐藏 */}
          {!isFullscreen && (
            <div className={`h-8 border-t flex items-center justify-between px-4 text-xs ${
              backgroundSettings.darkMode ? 'bg-gray-800 border-gray-700 text-gray-400' : 'bg-gray-50 border-gray-200 text-gray-600'
            }`}>
              <div className="flex items-center gap-4">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 text-xs"
                  onClick={handleAddChapter}
                >
                  <Plus className="w-3 h-3 mr-1" />
                  新建章节
                </Button>
              </div>
              <div className="flex items-center gap-4">
                <span>计划：创 6400</span>
                <span>完成情况</span>
                <span>本章：<span className="font-medium">{wordCount}</span></span>
              </div>
            </div>
          )}
        </div>
      </div>


      {/* 字体和背景设置小窗口 */}
      <FontSettingsDialog
        open={fontSettingsOpen}
        onOpenChange={setFontSettingsOpen}
        onSettingsChange={handleFontSettingsChange}
      />

      <BackgroundSettingsDialog
        open={backgroundSettingsOpen}
        onOpenChange={setBackgroundSettingsOpen}
        onSettingsChange={handleBackgroundSettingsChange}
      />
    </div>
  );
};

export default NovelDetail;