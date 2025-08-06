import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.8';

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
    const apiKey = Deno.env.get('runseDEEPSEEK_API_KEY');
    if (!apiKey) {
      throw new Error('润色AI API密钥未配置');
    }

    const { prompt, originalContent, polishRequirement, conversationHistory, cumulativeRequirements } = await req.json();

    // 从认证头获取用户ID
    const authHeader = req.headers.get('authorization');
    let userId = null;
    
    if (authHeader) {
      try {
        const supabaseUrl = Deno.env.get('SUPABASE_URL');
        const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
        
        if (supabaseUrl && supabaseServiceKey) {
          const supabase = createClient(supabaseUrl, supabaseServiceKey);
          const token = authHeader.replace('Bearer ', '');
          const { data: userData } = await supabase.auth.getUser(token);
          userId = userData.user?.id;
        }
      } catch (error) {
        console.error('获取用户信息失败:', error);
      }
    }

    if (!userId) {
      return new Response(
        JSON.stringify({ error: '用户未登录' }),
        { 
          status: 401, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    // 初始化Supabase客户端检查token限制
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

    console.log('润色AI函数被调用 - 使用DeepSeek-R1-0528 reasoner模型');
    console.log('用户ID:', userId);
    console.log(`用户token状态: ${currentTokens}/${tokenLimit}`);

    // 构建智能上下文感知的润色提示词
    let fullPrompt = `你是一位专业的小说编辑和文学润色专家，具有优秀的上下文记忆能力。

`;

    // 添加对话历史上下文
    if (conversationHistory && conversationHistory.length > 0) {
      fullPrompt += `【对话上下文】
以下是之前的润色历史，帮助你理解用户的需求演进：
${conversationHistory.slice(-6).map((msg, index) => 
  `${index + 1}. ${msg.role === 'user' ? '用户要求' : 'AI回复'}：${msg.content.substring(0, 200)}${msg.content.length > 200 ? '...' : ''}`
).join('\n')}

`;
    }

    // 添加累积需求
    if (cumulativeRequirements && cumulativeRequirements.length > 0) {
      fullPrompt += `【累积的润色要求】
请同时满足以下所有要求（按重要性排序）：
${cumulativeRequirements.map((req, index) => 
  `${index + 1}. ${req.content}${req.category ? ` [${req.category}]` : ''}`
).join('\n')}

`;
    }

    // 添加当前新要求
    if (polishRequirement && polishRequirement.trim()) {
      fullPrompt += `【本次新增要求】
${polishRequirement}

`;
    }

    // 添加原始内容
    if (originalContent && originalContent.trim()) {
      fullPrompt += `【需要润色的内容】
${originalContent}

`;
    }

    // 额外的具体指导
    if (prompt && prompt.trim() && prompt !== polishRequirement) {
      fullPrompt += `【额外指导】
${prompt}

`;
    }

    // 核心润色指令
    fullPrompt += `【润色指令】
请综合考虑以上所有要求和历史上下文，对内容进行专业润色。特别注意：

1. 🎯 **要求优先级**：必须同时满足所有累积的要求，新要求具有最高优先级
2. 📝 **内容保真**：严格保持原文的核心意思、情节和人物设定
3. ✨ **质量提升**：提升文字表达水平、可读性和文学性
4. 🔄 **连贯性**：确保风格与之前润色结果保持一致
5. 🚫 **去AI化**：避免AI痕迹，保持自然的人类写作风格
6. 📊 **冲突处理**：如果要求之间有冲突，以最新要求为准并说明

请直接输出润色后的内容，不需要其他说明。`;

    // 计算输入token
    const inputTokens = calculateTokens(fullPrompt);
    console.log(`输入token计算: ${inputTokens}`);
    
    // 预估检查
    const estimatedOutputTokens = Math.min(4000, Math.max(inputTokens, originalContent ? calculateTokens(originalContent) : 0));
    if (currentTokens + inputTokens + estimatedOutputTokens > tokenLimit) {
      return new Response(
        JSON.stringify({ error: '本次操作预计会超出token限制，请升级会员计划' }),
        { 
          status: 403, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    console.log('准备调用DeepSeek API进行润色 - 使用deepseek-reasoner模型（R1-0528）');

    // 添加重试机制和超时控制
    let response;
    const maxRetries = 3;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 600000); // 10分钟API超时
        
        console.log(`润色生成第${attempt}次尝试...`);
        
        response = await fetch('https://api.deepseek.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
            'User-Agent': 'Supabase-Functions/1.0'
          },
          body: JSON.stringify({
            model: 'deepseek-reasoner', // 升级到DeepSeek-R1-0528模型
            messages: [
              {
                role: 'system',
                content: '你是一位专业的小说润色专家，精通各种文学技巧和表达方式，能够提升文本的文学价值和可读性。'
              },
              {
                role: 'user',
                content: fullPrompt
              }
            ],
            temperature: 0.7,
            max_tokens: 4000,
            stream: false
          }),
          signal: controller.signal
        });
        
        clearTimeout(timeoutId);
        
        if (response.ok) {
          console.log(`润色生成第${attempt}次尝试成功`);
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
      console.error('API请求失败:', errorText);
      throw new Error(`润色API调用失败: ${response.status} ${errorText}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '';
    
    // 计算输出token
    const outputTokens = calculateTokens(content);
    const totalTokensUsed = inputTokens + outputTokens;
    
    console.log(`Token使用统计: 输入=${inputTokens}, 输出=${outputTokens}, 总计=${totalTokensUsed}`);
    
    // 更新用户token使用量 - 使用UPSERT避免唯一约束冲突
    try {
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
      } else {
        console.log(`成功更新用户${userId}的token使用量: +${totalTokensUsed} = ${currentTokens + totalTokensUsed}`);
      }
    } catch (usageError) {
      console.error('token使用量统计失败:', usageError);
    }

    console.log('润色内容生成成功');

    return new Response(JSON.stringify({ content }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('润色AI处理失败:', error);
    return new Response(JSON.stringify({ 
      error: error.message || '润色服务暂时不可用' 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
