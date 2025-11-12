/**
 * 一键续写上下文准备工具
 * 
 * 负责根据续写配置自动检测和读取各类上下文文件
 */

import { Novel, NovelChapter } from '@/types/novel';
import { OutlineFile, ChapterOutlineFile, ChapterOutline } from '@/types/outline';
import { NovelSummaryFile } from '@/types/summary';
import { GenerationSettings } from '@/types/generation';
import { OutlineFileService } from '@/services/OutlineFileService';
import { DetailedOutlineFileService } from '@/services/DetailedOutlineFileService';
import { ChapterOutlineFileService } from '@/services/ChapterOutlineFileService';
import { NovelSummaryService } from '@/services/NovelSummaryService';
import { ImitationService, ImitationFile } from '@/services/ImitationService';
import { MaterialService, MaterialFile } from '@/services/MaterialService';

/**
 * 三级文件匹配策略
 * 1. 精确匹配：file.name === novelTitle
 * 2. 包含匹配：file.name.includes(novelTitle) || novelTitle.includes(file.name)
 * 3. 用户选择：返回 null（未来支持）
 */

/**
 * 查找匹配的大纲文件
 */
export function findMatchingOutline(novelTitle: string): OutlineFile | null {
  const allFiles = OutlineFileService.getSortedFiles();
  
  // 精确匹配
  let matched = allFiles.find(file => file.name === novelTitle);
  if (matched) {
    console.log('[大纲匹配] 精确匹配成功:', matched.name);
    return matched;
  }
  
  // 包含匹配
  matched = allFiles.find(file => 
    file.name.includes(novelTitle) || novelTitle.includes(file.name)
  );
  if (matched) {
    console.log('[大纲匹配] 包含匹配成功:', matched.name);
    return matched;
  }
  
  console.log('[大纲匹配] 未找到匹配文件');
  return null;
}

/**
 * 查找匹配的细纲文件
 */
export function findMatchingDetailedOutline(novelTitle: string): OutlineFile | null {
  const allFiles = DetailedOutlineFileService.getSortedFiles();
  
  // 精确匹配
  let matched = allFiles.find(file => file.name === novelTitle);
  if (matched) {
    console.log('[细纲匹配] 精确匹配成功:', matched.name);
    return matched;
  }
  
  // 包含匹配
  matched = allFiles.find(file => 
    file.name.includes(novelTitle) || novelTitle.includes(file.name)
  );
  if (matched) {
    console.log('[细纲匹配] 包含匹配成功:', matched.name);
    return matched;
  }
  
  console.log('[细纲匹配] 未找到匹配文件');
  return null;
}

/**
 * 查找匹配的章纲文件
 */
export function findMatchingChapterOutline(novelTitle: string): ChapterOutlineFile | null {
  const allFiles = ChapterOutlineFileService.getSortedFiles();
  
  // 精确匹配
  let matched = allFiles.find(file => file.name === novelTitle);
  if (matched) {
    console.log('[章纲匹配] 精确匹配成功:', matched.name);
    return matched;
  }
  
  // 包含匹配
  matched = allFiles.find(file => 
    file.name.includes(novelTitle) || novelTitle.includes(file.name)
  );
  if (matched) {
    console.log('[章纲匹配] 包含匹配成功:', matched.name);
    return matched;
  }
  
  console.log('[章纲匹配] 未找到匹配文件');
  return null;
}

/**
 * 查找匹配的摘要文件
 */
export function findMatchingSummary(novelTitle: string, novelId: string): NovelSummaryFile | null {
  // 先尝试通过novelId精确查找
  let summaryFile = NovelSummaryService.getSummaryFile(novelId);
  if (summaryFile) {
    console.log('[摘要匹配] 通过ID精确匹配成功');
    return summaryFile;
  }
  
  // 再尝试通过小说名称查找
  summaryFile = NovelSummaryService.findSummaryByNovelName(novelTitle);
  if (summaryFile) {
    console.log('[摘要匹配] 通过名称匹配成功');
    return summaryFile;
  }
  
  console.log('[摘要匹配] 未找到匹配文件');
  return null;
}

/**
 * 获取前N章的完整内容
 */
export function getPreviousChaptersContent(
  novel: Novel,
  currentChapterId: string,
  count: number
): string[] {
  if (count <= 0) return [];
  
  const currentIndex = novel.chapters.findIndex(ch => ch.id === currentChapterId);
  if (currentIndex === -1) {
    console.warn('[章节内容读取] 未找到当前章节');
    return [];
  }
  
  const startIndex = Math.max(0, currentIndex - count);
  const previousChapters = novel.chapters.slice(startIndex, currentIndex);
  
  console.log(`[章节内容读取] 读取到前${previousChapters.length}章内容`);
  
  return previousChapters.map(ch => 
    `【${ch.title}】\n${ch.content}`
  );
}

/**
 * 解析章纲文件（支持结构化和文本两种格式）
 */
export function parseChapterOutlines(file: ChapterOutlineFile): ChapterOutline[] {
  // 如果有结构化数据，直接返回
  if (file.chapters && Array.isArray(file.chapters) && file.chapters.length > 0) {
    console.log('[章纲解析] 使用结构化数据，共', file.chapters.length, '章');
    return file.chapters;
  }
  
  // 如果有文本内容，解析文本
  if (file.textContent) {
    console.log('[章纲解析] 解析文本内容');
    const chapters: ChapterOutline[] = [];
    
    // 按"第X章"分割
    const chapterPattern = /第(\d+)章[：:\s]*(.*?)(?=第\d+章|$)/gs;
    let match;
    let chapterNumber = 1;
    
    while ((match = chapterPattern.exec(file.textContent)) !== null) {
      const content = match[0].trim();
      const title = match[2] || `第${chapterNumber}章`;
      
      chapters.push({
        id: `chapter_${chapterNumber}`,
        title: title.trim(),
        content: content,
        chapterNumber: chapterNumber,
        createdAt: file.createdAt
      });
      
      chapterNumber++;
    }
    
    // 如果没有匹配到章节，将整个内容作为一个章节
    if (chapters.length === 0 && file.textContent.trim()) {
      chapters.push({
        id: 'chapter_1',
        title: '章纲',
        content: file.textContent.trim(),
        chapterNumber: 1,
        createdAt: file.createdAt
      });
    }
    
    console.log('[章纲解析] 解析完成，共', chapters.length, '章');
    return chapters;
  }
  
  console.warn('[章纲解析] 文件中既没有结构化数据也没有文本内容');
  return [];
}

/**
 * 提取当前章章纲
 */
export function extractCurrentChapterOutline(
  file: ChapterOutlineFile,
  chapterIndex: number
): string {
  const chapters = parseChapterOutlines(file);
  
  // 注意：chapterIndex 是从0开始的索引，chapterNumber 是从1开始的编号
  const currentChapter = chapters.find(ch => ch.chapterNumber === chapterIndex + 1);
  
  if (!currentChapter) {
    console.warn(`[当前章章纲] 未找到第${chapterIndex + 1}章的章纲`);
    return '';
  }
  
  console.log(`[当前章章纲] 找到第${chapterIndex + 1}章章纲`);
  return `【第${currentChapter.chapterNumber}章章纲】\n${currentChapter.content}`;
}

/**
 * 提取前N章章纲
 */
export function extractPreviousChapterOutlines(
  file: ChapterOutlineFile,
  currentIndex: number,
  count: number
): string[] {
  if (count <= 0) return [];
  
  const chapters = parseChapterOutlines(file);
  const startChapterNumber = Math.max(1, currentIndex + 1 - count);
  const endChapterNumber = currentIndex; // 不包含当前章
  
  const previousOutlines = chapters
    .filter(ch => ch.chapterNumber >= startChapterNumber && ch.chapterNumber <= endChapterNumber)
    .map(ch => `【第${ch.chapterNumber}章章纲】\n${ch.content}`);
  
  console.log(`[前N章章纲] 提取第${startChapterNumber}-${endChapterNumber}章，共${previousOutlines.length}章`);
  return previousOutlines;
}

/**
 * 提取后N章章纲
 */
export function extractNextChapterOutlines(
  file: ChapterOutlineFile,
  currentIndex: number,
  count: number
): string[] {
  if (count <= 0) return [];
  
  const chapters = parseChapterOutlines(file);
  const startChapterNumber = currentIndex + 2; // 从当前章的下一章开始
  const endChapterNumber = Math.min(chapters.length, startChapterNumber + count - 1);
  
  const nextOutlines = chapters
    .filter(ch => ch.chapterNumber >= startChapterNumber && ch.chapterNumber <= endChapterNumber)
    .map(ch => `【第${ch.chapterNumber}章章纲】\n${ch.content}`);
  
  console.log(`[后N章章纲] 提取第${startChapterNumber}-${endChapterNumber}章，共${nextOutlines.length}章`);
  return nextOutlines;
}

/**
 * 获取前N章的摘要
 */
export function getPreviousSummaries(
  novel: Novel,
  novelId: string,
  currentChapterId: string,
  count: number
): string[] {
  if (count <= 0) return [];
  
  const summaryFile = findMatchingSummary(novel.title, novelId);
  if (!summaryFile || !summaryFile.segments || summaryFile.segments.length === 0) {
    console.log('[前N章摘要] 未找到摘要文件或摘要为空');
    return [];
  }
  
  const currentIndex = novel.chapters.findIndex(ch => ch.id === currentChapterId);
  if (currentIndex === -1) {
    console.warn('[前N章摘要] 未找到当前章节');
    return [];
  }
  
  const startChapter = Math.max(1, currentIndex + 1 - count);
  const endChapter = currentIndex; // 不包含当前章
  
  // 找出覆盖这个范围的摘要段
  const relevantSummaries = summaryFile.segments
    .filter(segment => {
      // 解析章节范围，如 "1-10章" 或 "48章"
      const rangeMatch = segment.chapterRange.match(/(\d+)(?:-(\d+))?章/);
      if (!rangeMatch) return false;
      
      const segmentStart = parseInt(rangeMatch[1]);
      const segmentEnd = rangeMatch[2] ? parseInt(rangeMatch[2]) : segmentStart;
      
      // 判断是否与目标范围有交集
      return !(segmentEnd < startChapter || segmentStart > endChapter);
    })
    .map(segment => `【${segment.chapterRange}摘要】\n${segment.content}`);
  
  console.log(`[前N章摘要] 找到${relevantSummaries.length}个相关摘要段`);
  return relevantSummaries;
}

/**
 * 读取仿写库内容
 */
export function getImitationContents(fileIds: string[]): string {
  if (!fileIds || fileIds.length === 0) return '';
  
  const contents: string[] = [];
  
  fileIds.forEach(id => {
    const file = ImitationService.getFileById(id);
    if (file && file.content) {
      contents.push(`【仿写素材：${file.name}】\n${file.content}`);
    }
  });
  
  console.log(`[仿写库读取] 读取到${contents.length}个文件`);
  return contents.join('\n\n---\n\n');
}

/**
 * 读取素材库内容
 */
export function getMaterialContents(fileIds: string[]): string {
  if (!fileIds || fileIds.length === 0) return '';
  
  const contents: string[] = [];
  
  fileIds.forEach(id => {
    const file = MaterialService.getFileById(id);
    if (file && file.content) {
      contents.push(`【素材：${file.name}】\n${file.content}`);
    }
  });
  
  console.log(`[素材库读取] 读取到${contents.length}个文件`);
  return contents.join('\n\n---\n\n');
}

/**
 * 统一入口：准备所有续写上下文
 */
export function prepareContextForContinueWriting(
  novel: Novel,
  currentChapterId: string,
  settings: GenerationSettings
): {
  currentChapterOutline: string;
  previousChapters: string[];
  previousChapterOutlines: string[];
  nextChapterOutlines: string[];
  previousSummaries: string[];
  detailedOutline: string;
  mainOutline: string;
  layeredSummaries: string;
  imitationContent: string;
  materialContent: string;
  foundFiles: {
    outline?: string;
    detailedOutline?: string;
    chapterOutline?: string;
    summary?: string;
  };
} {
  console.log('=== 续写上下文准备 ===');
  console.log('小说标题:', novel.title);
  console.log('小说ID:', novel.id);
  
  const currentIndex = novel.chapters.findIndex(ch => ch.id === currentChapterId);
  console.log('当前章节索引:', currentIndex);
  console.log('当前章节ID:', currentChapterId);
  
  const foundFiles: {
    outline?: string;
    detailedOutline?: string;
    chapterOutline?: string;
    summary?: string;
  } = {};
  
  // 1. 查找匹配的文件
  console.log('\n[同名文件检测]');
  const outlineFile = findMatchingOutline(novel.title);
  if (outlineFile) foundFiles.outline = outlineFile.name;
  
  const detailedOutlineFile = findMatchingDetailedOutline(novel.title);
  if (detailedOutlineFile) foundFiles.detailedOutline = detailedOutlineFile.name;
  
  const chapterOutlineFile = findMatchingChapterOutline(novel.title);
  if (chapterOutlineFile) foundFiles.chapterOutline = chapterOutlineFile.name;
  
  const summaryFile = findMatchingSummary(novel.title, novel.id);
  if (summaryFile) foundFiles.summary = summaryFile.name;
  
  // 2. 显示配置参数
  console.log('\n[配置参数]');
  console.log('- 读取大纲:', settings.enableOutlineReading);
  console.log('- 读取前N章内容:', settings.continueReadPreviousChapters);
  console.log('- 读取前N章章纲:', settings.continueReadPreviousChapterOutlines);
  console.log('- 读取后N章章纲:', settings.continueReadNextChapterOutlines);
  console.log('- 读取前N章摘要:', settings.continueReadPreviousSummaries);
  console.log('- 读取仿写库:', settings.enableImitationReading, 
    settings.enableImitationReading ? `(${settings.selectedImitationFileIds?.length || 0}个文件)` : '');
  console.log('- 读取素材库:', settings.enableMaterialReading,
    settings.enableMaterialReading ? `(${settings.selectedMaterialFileIds?.length || 0}个文件)` : '');
  
  // 3. 准备各类上下文
  console.log('\n[实际读取结果]');
  
  // 3.1 当前章章纲
  let currentChapterOutline = '';
  if (chapterOutlineFile && currentIndex !== -1) {
    currentChapterOutline = extractCurrentChapterOutline(chapterOutlineFile, currentIndex);
    if (currentChapterOutline) {
      console.log('✓ 读取到当前章章纲');
    }
  }
  
  // 3.2 前N章完整内容
  const previousChapters = getPreviousChaptersContent(
    novel,
    currentChapterId,
    settings.continueReadPreviousChapters || 0
  );
  if (previousChapters.length > 0) {
    console.log(`✓ 读取到前${previousChapters.length}章完整内容`);
  }
  
  // 3.3 前N章章纲
  let previousChapterOutlines: string[] = [];
  if (chapterOutlineFile && currentIndex !== -1 && settings.continueReadPreviousChapterOutlines) {
    previousChapterOutlines = extractPreviousChapterOutlines(
      chapterOutlineFile,
      currentIndex,
      settings.continueReadPreviousChapterOutlines
    );
    if (previousChapterOutlines.length > 0) {
      console.log(`✓ 读取到前${previousChapterOutlines.length}章章纲`);
    }
  }
  
  // 3.4 后N章章纲
  let nextChapterOutlines: string[] = [];
  if (chapterOutlineFile && currentIndex !== -1 && settings.continueReadNextChapterOutlines) {
    nextChapterOutlines = extractNextChapterOutlines(
      chapterOutlineFile,
      currentIndex,
      settings.continueReadNextChapterOutlines
    );
    if (nextChapterOutlines.length > 0) {
      console.log(`✓ 读取到后${nextChapterOutlines.length}章章纲`);
    }
  }
  
  // 3.5 前N章摘要
  let previousSummaries: string[] = [];
  if (settings.continueReadPreviousSummaries && settings.continueReadPreviousSummaries > 0) {
    previousSummaries = getPreviousSummaries(
      novel,
      novel.id,
      currentChapterId,
      settings.continueReadPreviousSummaries
    );
    if (previousSummaries.length > 0) {
      console.log(`✓ 读取到前${previousSummaries.length}段摘要`);
    }
  }
  
  // 3.6 大纲和细纲
  let mainOutline = '';
  let detailedOutline = '';
  
  if (settings.enableOutlineReading) {
    if (outlineFile?.outlineContent) {
      mainOutline = outlineFile.outlineContent;
      console.log('✓ 读取到大纲内容');
    }
    
    if (detailedOutlineFile?.outlineContent) {
      detailedOutline = detailedOutlineFile.outlineContent;
      console.log('✓ 读取到细纲内容');
    }
  }
  
  // 3.7 分层摘要（如果有）
  let layeredSummaries = '';
  if (summaryFile && summaryFile.segments && summaryFile.segments.length > 0) {
    layeredSummaries = summaryFile.segments
      .map(seg => `【${seg.chapterRange}】\n${seg.content}`)
      .join('\n\n');
    console.log(`✓ 读取到分层摘要（${summaryFile.segments.length}段）`);
  }
  
  // 3.8 仿写库内容
  let imitationContent = '';
  if (settings.enableImitationReading && settings.selectedImitationFileIds) {
    imitationContent = getImitationContents(settings.selectedImitationFileIds);
    if (imitationContent) {
      console.log(`✓ 读取到仿写库内容（${settings.selectedImitationFileIds.length}个文件）`);
    }
  }
  
  // 3.9 素材库内容
  let materialContent = '';
  if (settings.enableMaterialReading && settings.selectedMaterialFileIds) {
    materialContent = getMaterialContents(settings.selectedMaterialFileIds);
    if (materialContent) {
      console.log(`✓ 读取到素材库内容（${settings.selectedMaterialFileIds.length}个文件）`);
    }
  }
  
  console.log('=====================\n');
  
  return {
    currentChapterOutline,
    previousChapters,
    previousChapterOutlines,
    nextChapterOutlines,
    previousSummaries,
    detailedOutline,
    mainOutline,
    layeredSummaries,
    imitationContent,
    materialContent,
    foundFiles
  };
}
