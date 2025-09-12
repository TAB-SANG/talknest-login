import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.8';

// 使用校对AI密钥
const DEEPSEEK_API_KEY = Deno.env.get('JIAODUI_DEEPSEEK_API_KEY');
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
      console.error("校对AI密钥未配置");
      return new Response(
        JSON.stringify({ error: '服务器配置错误: 校对AI密钥(JIAODUI_DEEPSEEK_API_KEY)未设置' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }
    
    console.log('校对AI函数被调用 - 使用DeepSeek-R1-0528 reasoner模型');

    const { content, proofreadingType, userId, additionalRequirements } = await req.json();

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

    // 根据校对类型构建不同的系统提示词
    let systemPrompt = '';
    
    switch (proofreadingType) {
      case 'grammar':
        systemPrompt = `你是一个专业的语法校对专家。你将仔细检查文本的语法错误，包括：
1. 语法结构问题（主谓宾搭配、句子成分缺失等）
2. 标点符号使用错误
3. 错别字和同音字误用
4. 语序错误和语言表达不当
5. 时态一致性问题

校对时请保持原文的风格和表达意图，只修正明显的语法错误，不改变原意。`;
        break;
        
      case 'logic':
        systemPrompt = `你是一个专业的逻辑校对专家。你将检查文本的逻辑问题，包括：
1. 情节发展的逻辑一致性
2. 人物行为和性格的前后一致
3. 时间线和因果关系的合理性
4. 细节描述的逻辑矛盾
5. 故事设定的内在逻辑

校对时请指出逻辑问题并给出修改建议，保持故事的连贯性和可信度。`;
        break;
        
      case 'style':
        systemPrompt = `你是一个专业的文风校对专家。你将检查文本的风格问题，包括：
1. 语言风格的统一性
2. 词汇选择的准确性和恰当性
3. 句式结构的多样性和流畅度
4. 语言表达的生动性和感染力
5. 整体文风的协调性

校对时请保持原作者的个人风格，在此基础上提升表达效果和文学性。`;
        break;
        
      case 'comprehensive':
        systemPrompt = `你是一个专业的综合校对专家。你将全面检查文本，包括：
1. 语法错误和标点符号问题
2. 逻辑一致性和情节合理性
3. 文风统一性和表达效果
4. 错别字和用词不当
5. 整体质量和可读性

校对时请提供全面的修改建议，既要纠正错误，也要提升文本质量。`;
        break;
        
      default:
        systemPrompt = `你是一个专业的文本校对专家。你将仔细检查和修正文本中的各种问题，确保：
1. 语法正确，表达清晰
2. 逻辑一致，内容合理
3. 风格统一，质量上乘
4. 无错别字，用词准确
5. 整体优化，提升可读性

校对时请保持原文的核心意思和作者风格，进行必要的修正和优化。`;
    }

    let userPrompt = `请对以下文本进行${proofreadingType === 'grammar' ? '语法' : proofreadingType === 'logic' ? '逻辑' : proofreadingType === 'style' ? '文风' : proofreadingType === 'comprehensive' ? '综合' : '全面'}校对：

【原文】
${content}`;
    
    if (additionalRequirements) {
      userPrompt += `\n\n【特殊要求】\n${additionalRequirements}`;
    }

    userPrompt += `\n\n请提供校对后的文本，保持原文的风格和意图，只修正明显的问题。如果发现重要问题，请在文末简要说明修改要点。`;
    
    // 计算输入token
    const inputTokens = calculateTokens(systemPrompt + userPrompt);
    console.log(`输入token计算: ${inputTokens}`);
    
    // 预估检查
    const estimatedOutputTokens = Math.min(4000, Math.max(inputTokens, calculateTokens(content || '')));
    if (currentTokens + inputTokens + estimatedOutputTokens > tokenLimit) {
      return new Response(
        JSON.stringify({ error: '本次操作预计会超出token限制，请升级会员计划' }),
        { 
          status: 403, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }
    
    console.log('准备调用DeepSeek API进行校对 - 使用deepseek-reasoner模型（R1-0528）');
    
    // 添加重试机制和超时控制
    let response;
    const maxRetries = 3;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 600000); // 10分钟API超时
        
        console.log(`校对生成第${attempt}次尝试...`);
        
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
            temperature: 0.3, // 较低的温度以确保准确性
            max_tokens: 4000
          }),
          signal: controller.signal
        });
        
        clearTimeout(timeoutId);
        
        if (response.ok) {
          console.log(`校对生成第${attempt}次尝试成功`);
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
    const proofreadContent = data.choices[0].message.content;
    
    // 计算输出token
    const outputTokens = calculateTokens(proofreadContent);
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

    console.log('校对生成成功, 长度:', proofreadContent.length);

    return new Response(
      JSON.stringify({ proofreadContent }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('校对AI函数出错:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});