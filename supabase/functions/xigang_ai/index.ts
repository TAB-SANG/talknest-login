import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.8';
import { checkUserAccess, calculateTokens } from '../_shared/checkUserAccess.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // 处理CORS预检请求
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  // 检查环境变量
  const apiKey = Deno.env.get('XIGANG_DEEPSEEK_API_KEY');
  if (!apiKey) {
    console.error('XIGANG_DEEPSEEK_API_KEY 环境变量未设置');
    return new Response(
      JSON.stringify({ error: 'API密钥未配置' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }

  try {
    const { prompt, contexts = [], userId, batchInfo } = await req.json();

    // 初始化Supabase客户端
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // 检查用户token使用情况
    // 检查用户访问权限（会员状态和token余额）
    if (userId) {
      const inputText = prompt + (contexts ? JSON.stringify(contexts) : '');
      const estimatedTokens = calculateTokens(inputText) * 3;
      
      const accessCheck = await checkUserAccess(supabase, userId, estimatedTokens);
      
      if (!accessCheck.allowed) {
        return new Response(
          JSON.stringify({ 
            error: accessCheck.error,
            errorCode: accessCheck.errorCode,
            remainingQuota: accessCheck.remainingQuota 
          }),
          { 
            status: 403, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );
      }
    }

    // 根据是否有batchInfo决定日志内容
    if (batchInfo) {
      console.log(`卷岗AI函数被调用 - 分卷生成 ${batchInfo.current}/${batchInfo.total} - ${batchInfo.chapterRange}`);
    } else {
      console.log('卷岗AI函数被调用 - 使用DeepSeek-R1-0528 reasoner模型');
    }

    // 构建系统提示
    const systemPrompt = `你是一个专业的卷岗创作助手，专门负责将小说大纲细化为详细的分卷大纲。

【卷岗定义】
卷岗是介于大纲和章纲之间的中层规划，将整本小说按卷划分，每卷包含多个章节的详细规划。

【你的任务】
1. 根据大纲内容，合理分配每卷的章节范围和情节节点
2. 为每卷规划完整的情节弧（起承转合）
3. 标注每卷的核心事件、主要角色、情感走向
4. 确保卷与卷之间的节奏递进和剧情衔接

【输出格式要求】
每卷内容应包含：
- 卷标题和章节范围（如：第一卷 "初入江湖"（第1-100章））
- 本卷核心主题和情节主线
- 重要角色登场和关系变化
- 关键事件节点（按章节标注）
- 本卷高潮和结尾悬念
- 与下卷的承接点

请用中文回复，提供结构清晰、内容详实的卷岗。`;

    // 构建用户提示
    let userPrompt = prompt;
    if (contexts && contexts.length > 0) {
      userPrompt += '\n\n参考信息：\n' + contexts.map((ctx: any) => 
        `${ctx.type || '信息'}: ${ctx.content || ctx}`
      ).join('\n');
    }

    const inputTokens = calculateTokens(systemPrompt + userPrompt);
    console.log('输入token计算:', inputTokens);

    // 动态计算maxTokens
    let maxTokens = 5000; // 默认值
    if (batchInfo && batchInfo.targetWords) {
      // 每段目标字数对应的token数（字数×1.5作为保守估算）
      maxTokens = Math.ceil(batchInfo.targetWords * 1.5);
      console.log(`动态maxTokens: ${maxTokens} (目标字数: ${batchInfo.targetWords})`);
    }

    const API_URL = 'https://api.deepseek.com/v1/chat/completions';

    // 调用DeepSeek API的重试机制
    let lastError;
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        console.log(`卷岗生成第${attempt}次尝试...`);
        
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
            max_tokens: maxTokens,
            temperature: 0.7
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
        
        // 详细日志：查看完整响应结构
        console.log('DeepSeek API响应结构:', JSON.stringify({
          hasChoices: !!data.choices,
          choicesLength: data.choices?.length,
          firstChoice: data.choices?.[0] ? {
            hasMessage: !!data.choices[0].message,
            messageKeys: data.choices[0].message ? Object.keys(data.choices[0].message) : []
          } : null
        }));
        
        // DeepSeek Reasoner模型的响应可能在reasoning_content或content字段
        const message = data.choices?.[0]?.message;
        const content = message?.reasoning_content || message?.content;

        if (!content) {
          console.error('完整API响应:', JSON.stringify(data, null, 2));
          throw new Error(`API响应中没有找到卷岗内容。响应结构: ${JSON.stringify(message || {})}`);
        }
        
        console.log('成功提取内容，长度:', content.length);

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
              function_name: 'xigang_ai',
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
          JSON.stringify({ content }),
          {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );

      } catch (error) {
        console.error(`卷岗生成第${attempt}次尝试出错:`, error);
        lastError = error;
        
        if (attempt < 3) {
          await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
        }
      }
    }

    // 所有重试都失败了
    throw lastError;

  } catch (error) {
    console.error('卷岗AI函数出错:', error);
    return new Response(
      JSON.stringify({ error: error.message || '卷岗生成失败' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});