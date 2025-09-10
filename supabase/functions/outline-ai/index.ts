import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.8';

// 使用专门的大纲AI密钥
const DEEPSEEK_API_KEY = Deno.env.get('dagangDEEPSEEK_API_KEY');
const API_URL = "https://api.deepseek.com/v1/chat/completions";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Token计算函数
function calculateTokens(text: string): number {
  if (!text) return 0;
  
  const chineseChars = (text.match(/[\u4e00-\u9fa5]/g) || []).length;
  const otherChars = text.length - chineseChars;
  
  return Math.ceil(chineseChars * 1.3 + otherChars * 0.25);
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    if (!DEEPSEEK_API_KEY) {
      console.error("大纲生成API密钥未配置");
      return new Response(
        JSON.stringify({ error: '服务器配置错误: 大纲生成API密钥(dagangDEEPSEEK_API_KEY)未设置' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }
    
    console.log('大纲AI函数被调用 - 使用DeepSeek-R1-0528 reasoner模型');

    const { customPrompt, userId, outlinePrompt, outlineContext, additionalContext, mode, sourceOutline, currentBatch, existingChapters } = await req.json();

    if (!userId) {
      console.error('请求缺少用户ID');
      return new Response(
        JSON.stringify({ error: '用户未登录' }),
        { 
          status: 401, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    // 初始化Supabase客户端
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    
    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error('Supabase配置缺失');
    }
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    
    // 检查用户token限制
    const { data: tokenUsage } = await supabase
      .from('token_usage')
      .select('total_tokens')
      .eq('user_id', userId)
      .maybeSingle();
      
    const { data: profile } = await supabase
      .from('profiles')
      .select('words_quota')
      .eq('id', userId)
      .maybeSingle();
      
    const currentTokens = tokenUsage?.total_tokens || 0;
    const tokenLimit = profile?.words_quota || 10000;
    
    if (currentTokens >= tokenLimit) {
      return new Response(
        JSON.stringify({ error: '本月token配额已用完，请升级会员计划' }),
        { 
          status: 403, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }
    
    // 根据模式设置不同的系统提示词
    let systemPrompt: string;
    let userPrompt: string;
    
    if (mode === 'chapter') {
      // 章纲生成模式
      systemPrompt = `你是一个专业的章纲生成专家。你将根据小说大纲生成详细的章节纲要。
每个章纲应该包含：
1. 章节标题（简洁有力）
2. 章节内容（约200字的详细纲要，包含主要情节、人物行动、情感发展等）
3. 与整体故事的连接点

生成的章纲应该：
- 逻辑连贯，前后呼应
- 情节推进自然
- 人物发展合理
- 每章约200字的详细内容描述

请严格按照以下JSON格式输出：
{
  "chapters": [
    {
      "title": "章节标题",
      "content": "约200字的详细章节纲要内容..."
    }
  ]
}`;

      const startChapter = (currentBatch - 1) * 10 + 1;
      const endChapter = currentBatch * 10;
      
      userPrompt = `请基于以下小说大纲生成第${startChapter}章到第${endChapter}章的详细章纲：

小说大纲：
${sourceOutline}

要求：
1. 生成第${startChapter}章到第${endChapter}章，共10章
2. 每章约200字的详细内容描述
3. 保持与大纲的一致性和章节间的连贯性`;

      if (existingChapters && existingChapters.length > 0) {
        userPrompt += `\n\n已有章纲参考（保持连贯性）：
${existingChapters.map((ch: any) => `第${ch.chapterNumber}章 ${ch.title}: ${ch.content.substring(0, 100)}...`).join('\n')}`;
      }
      
    } else {
      // 原有的大纲生成模式
      systemPrompt = outlinePrompt || `你是一个小说大纲生成专家。你将根据用户的需求，创建出完整且详细的小说大纲。
      大纲应该包含清晰的章节结构、主要情节点、人物发展轨迹和主题元素。
      使用户能够根据此大纲轻松地展开小说创作。`;

      userPrompt = `请根据以下要求生成小说大纲：\n${customPrompt}`;
      
      if (outlineContext) {
        userPrompt += `\n\n大纲上下文环境：${outlineContext}`;
      }
      
      if (additionalContext) {
        userPrompt += `\n\n参考资料：\n${additionalContext}`;
      }
    }
    
    // 计算输入token
    const inputTokens = calculateTokens(systemPrompt + userPrompt);
    console.log(`输入token计算: ${inputTokens}`);
    
    // 预估检查
    const estimatedOutputTokens = Math.min(2000, inputTokens * 2);
    if (currentTokens + inputTokens + estimatedOutputTokens > tokenLimit) {
      return new Response(
        JSON.stringify({ error: '本次操作预计会超出token限制，请升级会员计划' }),
        { 
          status: 403, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }
    
    console.log('准备调用DeepSeek API生成大纲 - 使用deepseek-reasoner模型（R1-0528）');
    
    // 添加重试机制和超时控制
    let response;
    const maxRetries = 3;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 600000); // 10分钟API超时
        
        console.log(`大纲生成第${attempt}次尝试...`);
        
        response = await fetch(API_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${DEEPSEEK_API_KEY}`,
            'User-Agent': 'Supabase-Functions/1.0'
          },
          body: JSON.stringify({
            model: "deepseek-reasoner", // 升级到DeepSeek-R1-0528模型
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: userPrompt }
            ],
            temperature: 0.7,
            max_tokens: 4000
          }),
          signal: controller.signal
        });
        
        clearTimeout(timeoutId);
        
        if (response.ok) {
          console.log(`大纲生成第${attempt}次尝试成功`);
          break;
        } else {
          const errorText = await response.text();
          const error = new Error(`API响应错误: ${response.status} ${errorText}`);
          if (attempt === maxRetries) throw error;
          console.warn(`第${attempt}次尝试失败，准备重试:`, error.message);
          await new Promise(resolve => setTimeout(resolve, 1000 * attempt)); // 指数退避
        }
      } catch (error) {
        if (attempt === maxRetries) throw error;
        console.warn(`第${attempt}次尝试异常，准备重试:`, error.message);
        await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
      }
    }

    console.log('DeepSeek API响应状态:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('DeepSeek API错误响应:', errorText);
      
      let errorMessage = 'DeepSeek API错误';
      try {
        const errorData = JSON.parse(errorText);
        errorMessage = errorData.error?.message || errorData.error || errorMessage;
      } catch (e) {
        errorMessage = errorText || errorMessage;
      }
      
      return new Response(
        JSON.stringify({ error: `DeepSeek API错误: ${errorMessage}` }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    const data = await response.json();
    const content = data.choices[0].message.content;
    
    // 根据模式返回不同的响应格式
    if (mode === 'chapter') {
      // 计算输出token - 章纲模式
      const outputTokens = calculateTokens(content);
      const totalTokensUsed = inputTokens + outputTokens;
      
      console.log(`章纲Token使用统计: 输入=${inputTokens}, 输出=${outputTokens}, 总计=${totalTokensUsed}`);
      
      // 更新用户token使用量 - 使用UPSERT避免唯一约束冲突
      const { error: updateError } = await supabase
        .from('token_usage')
        .upsert({
          user_id: userId,
          total_tokens: currentTokens + totalTokensUsed,
          updated_at: new Date().toISOString()
        }, {
          onConflict: 'user_id'
        });
        
      if (updateError) {
        console.error('更新token使用量失败:', updateError);
        // 计费失败，不应该返回结果
        return new Response(
          JSON.stringify({ error: '服务暂时不可用，请稍后重试' }),
          { 
            status: 500, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
          }
        );
      } else {
        console.log(`成功更新用户${userId}的token使用量: +${totalTokensUsed} = ${currentTokens + totalTokensUsed}`);
      }

      console.log('章纲生成成功, 内容长度:', content.length);
      console.log('章纲生成内容预览:', content.substring(0, 200) + '...');
      
      return new Response(
        JSON.stringify({ chapters: content }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    } else {
      const outline = content;
    
    // 计算输出token
    const outputTokens = calculateTokens(outline);
    const totalTokensUsed = inputTokens + outputTokens;
    
    console.log(`Token使用统计: 输入=${inputTokens}, 输出=${outputTokens}, 总计=${totalTokensUsed}`);
    
    // 更新用户token使用量 - 使用UPSERT避免唯一约束冲突
    const { error: updateError } = await supabase
      .from('token_usage')
      .upsert({
        user_id: userId,
        total_tokens: currentTokens + totalTokensUsed,
        updated_at: new Date().toISOString()
      }, {
        onConflict: 'user_id'
      });
      
    if (updateError) {
      console.error('更新token使用量失败:', updateError);
      // 计费失败，不应该返回结果
      return new Response(
        JSON.stringify({ error: '服务暂时不可用，请稍后重试' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    } else {
      console.log(`成功更新用户${userId}的token使用量: +${totalTokensUsed} = ${currentTokens + totalTokensUsed}`);
    }

      console.log('大纲生成成功, 长度:', outline.length);

      return new Response(
        JSON.stringify({ outline }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
  } catch (error) {
    console.error('大纲AI函数出错:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});
