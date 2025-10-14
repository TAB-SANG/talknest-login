import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const deepseekApiKey = Deno.env.get('ZHAIYAO_DEEPSEEK_API_KEY');

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { 
      novelContent, 
      userId, 
      summaryType, 
      chapterRange 
    } = await req.json();

    if (!novelContent) {
      throw new Error('缺少必需的参数：novelContent');
    }

    // 根据摘要类型构建不同的系统提示
    let systemPrompt = '你是一个专业的小说摘要专家。';
    let userPrompt = '';

    if (summaryType === 'single-chapter') {
      // 单章摘要：100-300字
      systemPrompt += '你的任务是为单个章节生成简洁的摘要，字数控制在100-300字之间。摘要应包含本章的关键情节、重要对话和情节转折点。';
      userPrompt = `请为以下章节生成摘要（100-300字）：\n\n${novelContent}`;
    } else if (summaryType === 'merged-segment') {
      // 合并分段摘要：100-300字
      systemPrompt += '你的任务是为多个章节的合并内容生成摘要，字数控制在100-300字之间。摘要应提炼出这些章节的主要情节发展、关键人物变化和重要事件。';
      userPrompt = `请为${chapterRange}的内容生成合并摘要（100-300字）：\n\n${novelContent}`;
    } else {
      // 默认摘要
      systemPrompt += '请根据提供的内容生成简洁的摘要，字数控制在100-300字之间。';
      userPrompt = `请为以下内容生成摘要：\n\n${novelContent}`;
    }

    console.log('生成摘要 - 类型:', summaryType, '章节范围:', chapterRange);

    // 调用DeepSeek API
    const response = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${deepseekApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        max_tokens: 1000, // 300字约450 tokens
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('DeepSeek API error:', errorData);
      throw new Error(`DeepSeek API error: ${response.status} - ${errorData.error?.message || 'Unknown error'}`);
    }

    const data = await response.json();
    const generatedSummary = data.choices[0].message.content;

    console.log('摘要生成成功，长度:', generatedSummary.length);

    // 如果启用了字符配额扣除，更新用户使用量
    if (userId) {
      try {
        // 计算消耗的字符数（输入+输出）
        const inputChars = novelContent.length;
        const outputChars = generatedSummary.length;
        const totalChars = inputChars + outputChars;

        console.log('字符消耗 - 输入:', inputChars, '输出:', outputChars, '总计:', totalChars);

        // 这里可以调用字符配额扣除函数
        // await deductCharacterQuota(userId, totalChars);
      } catch (quotaError) {
        console.error('更新字符配额失败:', quotaError);
        // 配额更新失败不影响摘要生成结果
      }
    }

    return new Response(JSON.stringify({ 
      summary: generatedSummary,
      chapterRange: chapterRange || '',
      summaryType: summaryType || 'default'
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error in summary_ai function:', error);
    return new Response(JSON.stringify({ 
      error: error.message || '生成摘要时发生未知错误'
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
