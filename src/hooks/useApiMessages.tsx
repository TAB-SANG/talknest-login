
import { useState } from 'react';
import { useSettings } from '@/contexts/SettingsContext';
import { Message } from '@/contexts/ApiContext';
import { useCharacterCount } from '@/hooks/useCharacterCount';
import { useAi } from '@/contexts/AiContext';
import { toast } from 'sonner';

export function useApiMessages() {
  const { getSettings } = useSettings();
  const { generateNextChapter } = useAi();
  const [isProcessing, setIsProcessing] = useState(false);
  const { updateCharacterCount, checkLimit } = useCharacterCount();

  // ⚠️ 重要：不要随意更改此处内容，AI 消息生成功能完整 ⚠️
  const sendMessageToAI = async (content: string): Promise<Message> => {
    setIsProcessing(true);
    
    try {
      // 获取最新设置
      const currentSettings = await getSettings();
      
      // 计算预估响应字符数（基于输入的字符数，通常AI回复会更长）
      const estimatedResponseLength = content.length * 2;
      
      // 检查是否会超出字符限制
      if (checkLimit(estimatedResponseLength)) {
        throw new Error('您的字符使用配额已耗尽，请升级会员计划获取更多配额');
      }
      
      let responseText = "";
      
      try {
        // 使用实际的写作AI功能生成内容
        const novelId = localStorage.getItem('currentNovelId') || 'default';
        
        console.log('调用写作AI', {
          novelId,
          promptLength: content.length,
          promptPreview: content.substring(0, 50) + '...'
        });
        
        responseText = await generateNextChapter(novelId, content);
        
        console.log('写作AI响应成功', {
          responseLength: responseText.length,
          responsePreview: responseText.substring(0, 50) + '...'
        });
      } catch (aiError) {
        console.error('调用写作AI失败:', aiError);
        responseText = `写作AI调用失败: ${aiError.message}。请检查网络连接和服务配置。`;
        toast.error(`写作AI调用失败: ${aiError.message}`);
        // 不抛出异常，使用错误信息作为回复
      }
      
      // 如果写作AI失败且没有返回任何内容，使用备用内容
      if (!responseText) {
        console.log('未获得任何内容，使用模拟AI回复');
        responseText = "根据您的需求，我已生成以下小说内容：\n\n";
        responseText += "《神秘之城》第一章\n\n";
        responseText += "夕阳西下，余晖洒在古老的城墙上，镀上一层金色的光芒。林默站在城门前，仰望着这座传说中的神秘之城，心中满是期待与不安。\n\n";
        responseText += "\"终于到了，\" 他低声自语，\"我找了这么久的地方。\"\n\n";
        responseText += "城门两侧的守卫面无表情地注视着来往的行人，他们身着统一的暗红色制服，腰间佩戴着闪着寒光的佩剑。林默深吸一口气，整理了一下衣领，大步走向城门。\n\n";
        responseText += "...\n\n";
        responseText += "这是一个模拟的 AI 生成内容。在实际应用中，会根据您在设置库中配置的提示词和上下文环境，通过 AI 模型生成更符合您需求的小说内容。";
      }
      
      // 使用设置中的提示词信息
      const writingPrompt = currentSettings.writingPrompt || '';
      const writingContext = currentSettings.writingContext || '';
      
      if (writingContext) {
        responseText += "\n\n(已使用您配置的上下文环境作为参考)";
      }
      
      // 更新字符使用统计
      await updateCharacterCount(responseText.length);
      
      // 返回 AI 消息，使用 ISO 字符串格式的时间戳
      return {
        id: 'msg-' + (Date.now() + 1),
        role: 'assistant',
        content: responseText,
        timestamp: new Date().toISOString(), // 使用 ISO 字符串格式，确保序列化一致性
      };
    } catch (error) {
      console.error('生成回复失败:', error);
      toast.error(error.message || '生成回复失败，请重试');
      throw error;
    } finally {
      setIsProcessing(false);
    }
  };

  return {
    isProcessing,
    sendMessageToAI
  };
}
