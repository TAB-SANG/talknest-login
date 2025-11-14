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
      case 'conservative':
        systemPrompt = `你是一个保守的校对助手。请ONLY修正明显的错误，保持原文风格和表达方式完全不变。
        
严格要求：
1. 只修正明显的错别字（如"因该"改为"应该"）
2. 只修正明显的语法错误和标点错误
3. 绝对不要改变原文的表达方式、用词选择或文风
4. 绝对不要重新组织句子结构
5. 如果没有明显错误，请保持原文完全不变
6. 宁可保守也不要过度修改

重要：如果文本没有明显错误，请原样输出，一个字都不要改动。`;
        break;
      case 'comprehensive':
      default:
        systemPrompt = `你是一个保守的综合校对助手。请谨慎地检查文本，只修正确实存在的问题。
        
要求：
1. 只纠正明显的语法错误和标点符号问题
2. 只修正明显的逻辑矛盾（如前后文冲突）
3. 保持原文的表达方式和风格完全不变
4. 保持原文的核心意思和特色
5. 如果没有明显问题，请保持原文不变

重要提示：请保守校对，宁可不改也不要过度修改。`;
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

        // ✅ 使用DeepSeek API返回的实际token数（精准计价）
        if (!data.usage || !data.usage.total_tokens) {
          console.error('API未返回token使用数据:', data);
          throw new Error('API未返回token使用数据');
        }

        const actualPromptTokens = data.usage.prompt_tokens;
        const actualCompletionTokens = data.usage.completion_tokens;
        const actualTotalTokens = data.usage.total_tokens;

        console.log('✅ 实际token使用:', { total: actualTotalTokens });

        // 更新用户token使用量（使用原子操作）
        if (userId) {
          await supabase.rpc('increment_user_tokens', {
            p_user_id: userId,
            p_delta: actualTotalTokens
          });

          // 获取动态价格配置并记录日志
          const { data: pricingData } = await supabase.rpc('get_active_pricing');
          if (pricingData && pricingData.length > 0) {
            const pricing = pricingData[0];
            const inputCost = (actualPromptTokens / 1000) * pricing.input_price * (1 + pricing.markup_percentage / 100);
            const outputCost = (actualCompletionTokens / 1000) * pricing.output_price * (1 + pricing.markup_percentage / 100);
            const totalCost = inputCost + outputCost;

            await supabase.from('token_usage_logs').insert({
              user_id: userId,
              function_name: 'jiaodui_ai',
              prompt_tokens: actualPromptTokens,
              completion_tokens: actualCompletionTokens,
              total_tokens: actualTotalTokens,
              input_cost: inputCost,
              output_cost: outputCost,
              total_cost: totalCost,
              markup_percentage: pricing.markup_percentage
            });
          }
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