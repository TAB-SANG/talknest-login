# AI 系统提示词修复总结

## 已修复的文件

### ✅ 完全修复
1. **src/hooks/useAiOperations.tsx**
   - ✅ zhaiyao (摘要)
   - ✅ xiaoshuochuangzuo (写作)  
   - ✅ tags (标签)

2. **src/hooks/outline/useOutlineGeneration.ts**
   - ✅ dagang (大纲)

3. **src/components/v2/novel/PolishDialog.tsx**
   - ✅ runse (润色)

4. **src/hooks/imitation/useImitationGeneration.ts**
   - ✅ fangxie (仿写)

5. **src/hooks/material/useMaterialGeneration.ts**
   - ✅ sucai (素材)

6. **src/components/novel/ProofreadingDialog.tsx**
   - ✅ jiaodui (校对)

### ⚠️ 需要继续修复
以下文件还需要添加useSettings并使用settings.systemPrompts:

7. **src/hooks/novel/useContinueWriting.ts**
   - xiaoshuochuangzuo (续写)
   - 需要添加useSettings导入
   - 需要使用settings.systemPrompts.writing

8. **src/hooks/outline/useChapterOutlineGeneration.ts**
   - zhanggang (章纲)
   - 需要添加useSettings导入
   - 需要使用settings.systemPrompts.outline

9. **src/hooks/outline/useDetailedOutlineGeneration.ts**
   - xigang (细纲)  
   - 需要添加useSettings导入
   - 需要使用settings.systemPrompts.outline

10. **src/hooks/summary/useSummaryGeneration.ts**
    - zhaiyao (摘要-章节级)
    - 需要添加useSettings导入
    - 需要使用settings.systemPrompts.summary

11. **src/hooks/summary/useNovelSummaryGeneration.ts**
    - zhaiyao (摘要-小说级)
    - 需要添加useSettings导入
    - 需要使用settings.systemPrompts.summary

12. **src/hooks/outline/useSimpleChapterOutlineGeneration.ts**
    - zhanggang (简单章纲)
    - 需要添加useSettings导入
    - 需要使用settings.systemPrompts.outline

13. **src/hooks/useApiMessages.tsx**
    - xiaoshuochuangzuo (对话模式写作)
    - 已有useSettings
    - 需要修改logAiCall调用使用settings.systemPrompts.writing

## 修复模式

每个文件需要：
1. 添加导入: `import { useSettings } from '@/contexts/SettingsContext';`
2. 在hook/组件中添加: `const { settings } = useSettings();`
3. 修改systemPrompt获取方式:
   ```typescript
   const systemPrompt = settings?.systemPrompts?.xxx || getSystemPrompt('xxx');
   ```
4. 在requestBody中添加systemPrompt:
   ```typescript
   requestBody: {
     // ... other fields
     systemPrompt
   }
   ```

## 开发者模式问题

开发者模式点击消失的问题可能在：
- DeveloperSettings组件状态管理
- settings保存逻辑
- 检查useSettings中的updateField是否正确保存
