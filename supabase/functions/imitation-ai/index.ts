import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.8';

// 使用仿写AI密钥
const DEEPSEEK_API_KEY = Deno.env.get('FANGXIE_DEEPSEEK_API_KEY');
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
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    if (!DEEPSEEK_API_KEY) {
      console.error("仿写AI密钥未配置");
      return new Response(
        JSON.stringify({ error: '服务器配置错误: 仿写AI密钥(FANGXIE_DEEPSEEK_API_KEY)未设置' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }
    
    console.log('仿写AI函数被调用 - 使用DeepSeek-R1-0528 reasoner模型');

    const { prompt, referenceText, imitationType, userId, additionalContext } = await req.json();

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

    // 根据仿写类型构建不同的系统提示词
    let systemPrompt = '';
    
    switch (imitationType) {
      case 'style':
        systemPrompt = `你是一个专业的文风仿写专家。你将分析参考文本的写作风格特点，包括：
1. 语言特色和词汇选择
2. 句式结构和节奏韵律
3. 修辞手法和表达方式
4. 情感色彩和语气语调
5. 叙述视角和表现手法

然后运用这些风格特点，创作出风格相似但内容不同的新文本。仿写应该做到"神似"而非"形似"，重点模仿写作技巧和表达方式。`;
        break;
        
      case 'structure':
        systemPrompt = `你是一个专业的结构仿写专家。你将分析参考文本的结构特点，包括：
1. 段落安排和层次组织
2. 开头、发展、高潮、结尾的布局
3. 情节推进的节奏和方式
4. 人物出场和退场的时机
5. 场景转换和时空跳跃

然后运用相似的结构框架，创作出结构相近但内容不同的新文本。注重模仿文本的组织逻辑和叙事技巧。`;
        break;
        
      case 'theme':
        systemPrompt = `你是一个专业的主题仿写专家。你将分析参考文本的主题内容，包括：
1. 核心思想和主题思路
2. 情感表达和价值观念
3. 人物关系和社会背景
4. 矛盾冲突和解决方式
5. 寓意内涵和象征意义

然后在相似的主题框架下，创作出主题相近但表现方式不同的新文本。重点模仿思想深度和主题表达。`;
        break;
        
      default:
        systemPrompt = `你是一个专业的综合仿写专家。你将全面分析参考文本的各种特点，包括：
1. 写作风格和语言特色
2. 结构安排和叙事技巧
3. 主题内容和思想表达
4. 人物塑造和情节设计
5. 整体氛围和艺术效果

然后综合运用这些特点，创作出既保持原文精髓又具有新意的文本。仿写应该达到"形神兼备"的效果。`;
    }

    let userPrompt = `请仿写以下参考文本：

【参考文本】
${referenceText}

【仿写要求】
${prompt}`;
    
    if (additionalContext) {
      userPrompt += `\n\n【额外信息】\n${additionalContext}`;
    }

    userPrompt += `\n\n请基于参考文本的特点，创作出风格相似但内容不同的新文本。注意保持原文的精神内核，同时体现出创新和个人理解。`;
    
    // 计算输入token
    const inputTokens = calculateTokens(systemPrompt + userPrompt);
    console.log(`输入token计算: ${inputTokens}`);
    
    // 预估检查
    const estimatedOutputTokens = Math.min(3000, Math.max(inputTokens, calculateTokens(referenceText || '')));
    if (currentTokens + inputTokens + estimatedOutputTokens > tokenLimit) {
      return new Response(
        JSON.stringify({ error: '本次操作预计会超出token限制，请升级会员计划' }),
        { 
          status: 403, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }
    
    console.log('准备调用DeepSeek API进行仿写 - 使用deepseek-reasoner模型（R1-0528）');
    
    // 添加重试机制和超时控制
    let response;
    const maxRetries = 3;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 600000); // 10分钟API超时
        
        console.log(`仿写生成第${attempt}次尝试...`);
        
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
            temperature: 0.8,
            max_tokens: 4000
          }),
          signal: controller.signal
        });
        
        clearTimeout(timeoutId);
        
        if (response.ok) {
          console.log(`仿写生成第${attempt}次尝试成功`);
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
    const imitation = data.choices[0].message.content;
    
    // 计算输出token
    const outputTokens = calculateTokens(imitation);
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

    console.log('仿写生成成功, 长度:', imitation.length);

    return new Response(
      JSON.stringify({ imitation }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('仿写AI函数出错:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});