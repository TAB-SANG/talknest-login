import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.8';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Token计算函数
function calculateTokens(text: string): number {
  const chineseChars = (text.match(/[\u4e00-\u9fff]/g) || []).length;
  const otherChars = text.replace(/[\u4e00-\u9fff]/g, '').length;
  return Math.ceil(chineseChars * 1.5 + otherChars * 0.25);
}

serve(async (req) => {
  // 处理CORS预检请求
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  // 检查环境变量
  const apiKey = Deno.env.get('JIAODUI_DEEPSEEK_API_KEY');
  if (!apiKey) {
    console.error('JIAODUI_DEEPSEEK_API_KEY 环境变量未设置');
    return new Response(
      JSON.stringify({ error: 'API密钥未配置' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }

  try {
    const { content, proofreadingType = 'comprehensive', userId, additionalRequirements } = await req.json();

    // 初始化Supabase客户端
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // 检查用户token使用情况
    if (userId) {
      const { data: tokenData } = await supabase
        .from('token_usage')
        .select('total_tokens')
        .eq('user_id', userId)
        .single();

      const { data: profileData } = await supabase
        .from('profiles')
        .select('words_quota')
        .eq('id', userId)
        .single();

      const currentTokens = tokenData?.total_tokens || 0;
      const tokenLimit = profileData?.words_quota || 500000;
      
      const inputTokens = calculateTokens(content + (additionalRequirements || ''));
      const estimatedOutputTokens = Math.min(inputTokens * 1.2, 4000);
      const totalEstimatedTokens = currentTokens + inputTokens + estimatedOutputTokens;

      if (totalEstimatedTokens > tokenLimit) {
        return new Response(
          JSON.stringify({ error: '用户token配额不足' }),
          { 
            status: 429, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );
      }
    }

    console.log('校对AI函数被调用 - 使用DeepSeek-R1-0528 reasoner模型');

    // 构建不同类型的系统提示
    let systemPrompt;
    switch (proofreadingType) {
      case 'grammar':
        systemPrompt = `你是一个专业的语法校对助手。请仔细检查文本中的语法错误、标点符号使用、句式结构等问题，并进行纠正。
        
要求：
1. 纠正语法错误和标点符号问题
2. 优化句式结构，提高可读性
3. 保持原文的意思和风格不变
4. 只进行必要的语法修正

请直接输出校对后的文本内容。`;
        break;
      case 'logic':
        systemPrompt = `你是一个专业的逻辑校对助手。请检查文本中的逻辑问题、内容连贯性、前后矛盾等问题。
        
要求：
1. 检查逻辑连贯性和一致性
2. 发现并修正前后矛盾的内容
3. 优化段落之间的过渡
4. 保持原文的核心观点和风格

请直接输出校对后的文本内容。`;
        break;
      case 'style':
        systemPrompt = `你是一个专业的文风校对助手。请优化文本的表达方式、用词准确性、语言风格等。
        
要求：
1. 优化用词选择，提高表达准确性
2. 统一文风，增强语言感染力
3. 改善语言流畅度和节奏感
4. 保持原文的核心内容不变

请直接输出校对后的文本内容。`;
        break;
      case 'comprehensive':
      default:
        systemPrompt = `你是一个专业的综合校对助手。请全面检查并优化文本的语法、逻辑、文风等各个方面。
        
要求：
1. 纠正语法错误和标点符号问题
2. 检查逻辑连贯性，修正矛盾之处
3. 优化表达方式和用词准确性
4. 提高整体可读性和语言质量
5. 保持原文的核心意思和风格特色

请直接输出校对后的文本内容。`;
        break;
    }

    // 构建用户提示
    let userPrompt = `请校对以下文本：\n\n${content}`;
    if (additionalRequirements) {
      userPrompt += `\n\n特殊要求：${additionalRequirements}`;
    }

    const inputTokens = calculateTokens(systemPrompt + userPrompt);
    console.log('输入token计算:', inputTokens);

    console.log('准备调用DeepSeek API进行校对 - 使用deepseek-reasoner模型（R1-0528）');

    const API_URL = 'https://api.deepseek.com/v1/chat/completions';

    // 调用DeepSeek API的重试机制
    let lastError;
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        console.log(`校对生成第${attempt}次尝试...`);
        
        const response = await fetch(API_URL, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
            'User-Agent': 'Supabase-Functions/1.0'
          },
          body: JSON.stringify({
            model: "deepseek-reasoner",
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: userPrompt }
            ],
            max_tokens: 4000,
            temperature: 0.3
          })
        });

        if (!response.ok) {
          const errorText = await response.text();
          const error = new Error(`API响应错误: ${response.status} ${errorText}`);
          console.error(`第${attempt}次尝试失败:`, error.message);
          
          if (attempt < 3) {
            console.warn(`第${attempt}次尝试失败，准备重试: ${error.message}`);
            await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
            lastError = error;
            continue;
          }
          throw error;
        }

        const data = await response.json();
        const proofreadContent = data.choices?.[0]?.message?.content;

        if (!proofreadContent) {
          throw new Error('API响应中没有找到校对内容');
        }

        const outputTokens = calculateTokens(proofreadContent);
        console.log('输出token计算:', outputTokens);

        // 更新用户token使用量
        if (userId) {
          const totalNewTokens = inputTokens + outputTokens;
          await supabase
            .from('token_usage')
            .upsert({
              user_id: userId,
              total_tokens: supabase.rpc('increment', { delta: totalNewTokens })
            });
        }

        return new Response(
          JSON.stringify({ proofreadContent }),
          {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );

      } catch (error) {
        console.error(`校对生成第${attempt}次尝试出错:`, error);
        lastError = error;
        
        if (attempt < 3) {
          await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
        }
      }
    }

    // 所有重试都失败了
    throw lastError;

  } catch (error) {
    console.error('校对AI函数出错:', error);
    return new Response(
      JSON.stringify({ error: error.message || '校对失败' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});