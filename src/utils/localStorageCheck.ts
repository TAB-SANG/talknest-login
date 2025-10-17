import { Novel } from '@/types/novel';
import { OutlineFileService } from '@/services/OutlineFileService';
import { MaterialService } from '@/services/MaterialService';
import { ChapterOutlineFileService } from '@/services/ChapterOutlineFileService';
import { DetailedOutlineFileService } from '@/services/DetailedOutlineFileService';
import { SummaryService } from '@/services/SummaryService';
import { SummaryOriginalService } from '@/services/SummaryOriginalService';
import { ImitationService } from '@/services/ImitationService';
import { ImitationOriginalService } from '@/services/ImitationOriginalService';
import { SimpleRuleService } from '@/services/SimpleRuleService';
import { generateCopyName } from './fileNameUtils';

/**
 * 检查本地存储中是否存在同名文件
 */
export function checkLocalDuplicateFile(
  fileName: string,
  fileType: string,
  fileSubtype?: string
): boolean {
  switch (fileType) {
    case 'novel':
      // 小说创作
      const novels: Novel[] = JSON.parse(localStorage.getItem('novels') || '[]');
      return novels.some(novel => novel.title === fileName);

    case 'outline':
      // 大纲库
      if (fileSubtype === 'rules') {
        // 左侧：大纲规则
        const simpleRuleFiles = SimpleRuleService.getAllRuleFiles('outline');
        return simpleRuleFiles.some(file => file.name === fileName);
      } else {
        // 右侧：生成的大纲文件
        const outlineFiles = OutlineFileService.getAllOutlineTextFiles();
        return outlineFiles.some(file => file.name === fileName);
      }

    case 'chapter':
      // 章纲库
      if (fileSubtype === 'rules') {
        // 左侧：章纲规则
        const chapterRuleFiles = SimpleRuleService.getAllRuleFiles('chapter');
        return chapterRuleFiles.some(file => file.name === fileName);
      } else {
        // 右侧：章纲文件
        const chapterFiles = ChapterOutlineFileService.getAllFiles();
        return chapterFiles.some(file => file.name === fileName);
      }

    case 'detailed':
      // 细纲库
      if (fileSubtype === 'rules') {
        // 左侧：细纲规则
        const detailedRuleFiles = SimpleRuleService.getAllRuleFiles('detailed');
        return detailedRuleFiles.some(file => file.name === fileName);
      } else {
        // 右侧：细纲文件
        const detailedFiles = DetailedOutlineFileService.getAllFiles();
        return detailedFiles.some(file => file.name === fileName);
      }

    case 'material':
      // 素材库
      if (fileSubtype === 'original') {
        // 左侧：原文件
        const originalFiles = MaterialService.getAllOriginalFiles();
        return originalFiles.some(file => file.name === fileName);
      } else {
        // 右侧：素材文件
        const materialFiles = MaterialService.getAllFiles();
        return materialFiles.some(file => file.name === fileName);
      }

    case 'summary':
      // 摘要库
      if (fileSubtype === 'original') {
        // 左侧：原文件 - 使用chapterName作为标识
        const summaryOriginalFiles = SummaryOriginalService.getAllFiles();
        return summaryOriginalFiles.some(file => file.chapterName === fileName);
      } else {
        // 右侧：摘要文件
        const summaryFiles = SummaryService.getAllFiles();
        return summaryFiles.some(file => file.name === fileName);
      }

    case 'imitation':
      // 仿写库
      if (fileSubtype === 'original') {
        // 左侧：原文件 - 使用chapterName作为标识
        const imitationOriginalFiles = ImitationOriginalService.getAllFiles();
        return imitationOriginalFiles.some(file => file.chapterName === fileName);
      } else {
        // 右侧：仿写文件
        const imitationFiles = ImitationService.getAllFiles();
        return imitationFiles.some(file => file.name === fileName);
      }

    default:
      return false;
  }
}

/**
 * 获取本地存储中的所有文件名
 */
export function getLocalFileNames(
  fileType: string,
  fileSubtype?: string
): string[] {
  switch (fileType) {
    case 'novel':
      const novels: Novel[] = JSON.parse(localStorage.getItem('novels') || '[]');
      return novels.map(novel => novel.title);

    case 'outline':
      if (fileSubtype === 'rules') {
        const simpleRuleFiles = SimpleRuleService.getAllRuleFiles('outline');
        return simpleRuleFiles.map(file => file.name);
      } else {
        const outlineFiles = OutlineFileService.getAllOutlineTextFiles();
        return outlineFiles.map(file => file.name);
      }

    case 'chapter':
      if (fileSubtype === 'rules') {
        const chapterRuleFiles = SimpleRuleService.getAllRuleFiles('chapter');
        return chapterRuleFiles.map(file => file.name);
      } else {
        const chapterFiles = ChapterOutlineFileService.getAllFiles();
        return chapterFiles.map(file => file.name);
      }

    case 'detailed':
      if (fileSubtype === 'rules') {
        const detailedRuleFiles = SimpleRuleService.getAllRuleFiles('detailed');
        return detailedRuleFiles.map(file => file.name);
      } else {
        const detailedFiles = DetailedOutlineFileService.getAllFiles();
        return detailedFiles.map(file => file.name);
      }

    case 'material':
      if (fileSubtype === 'original') {
        const originalFiles = MaterialService.getAllOriginalFiles();
        return originalFiles.map(file => file.name);
      } else {
        const materialFiles = MaterialService.getAllFiles();
        return materialFiles.map(file => file.name);
      }

    case 'summary':
      if (fileSubtype === 'original') {
        const summaryOriginalFiles = SummaryOriginalService.getAllFiles();
        return summaryOriginalFiles.map(file => file.chapterName);
      } else {
        const summaryFiles = SummaryService.getAllFiles();
        return summaryFiles.map(file => file.name);
      }

    case 'imitation':
      if (fileSubtype === 'original') {
        const imitationOriginalFiles = ImitationOriginalService.getAllFiles();
        return imitationOriginalFiles.map(file => file.chapterName);
      } else {
        const imitationFiles = ImitationService.getAllFiles();
        return imitationFiles.map(file => file.name);
      }

    default:
      return [];
  }
}

/**
 * 生成本地存储的副本名称
 */
export function generateLocalCopyName(
  originalName: string,
  fileType: string,
  fileSubtype?: string
): string {
  const existingNames = getLocalFileNames(fileType, fileSubtype);
  return generateCopyName(originalName, existingNames);
}
