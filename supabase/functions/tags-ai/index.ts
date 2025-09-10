import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.8';

// 使用专门的标签AI密钥
const DEEPSEEK_API_KEY = Deno.env.get('biaoqianDEEPSEEK_API_KEY');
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
      console.error("标签生成API密钥未配置");
      return new Response(
        JSON.stringify({ error: '服务器配置错误: 标签生成API密钥(biaoqianDEEPSEEK_API_KEY)未设置' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }
    
    console.log('标签AI函数被调用 - 使用DeepSeek-R1-0528 reasoner模型');
    
    const { prompt, tagsContext, tagsPrompt, userId, additionalContext } = await req.json();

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
    
    // 检查是否包含知识库内容
    const hasKnowledgeBase = tagsContext && tagsContext.includes('# 标签维度知识库');
    console.log('标签维度上下文环境包含知识库:', hasKnowledgeBase);

    // 使用从前端传来的提示词，如果没有则使用默认值
    const systemPrompt = tagsPrompt || `你是一个专业的小说标签维度生成专家。请根据用户提供的作品类型和主题，生成16-22个结构化的标签维度。

每个标签维度必须包含以下三个部分，格式严格按照以下模式：
【序号、维度名称；核心要素；具体定义和规则（如适用，包含能量形式/体系/机制等；相关案例或参考作品）】

示例格式：
1、世界法则轴；能量体系；定义能量形式及流转规则（如灵气/魔力/科技能源；修真界的灵气吸收与经脉循环体系）
2、问题诊断轴；节奏拖沓；过多环境细节描写导致叙事节奏缓慢；《XX异闻录》、《山海经异闻》等作品参考）
3、角色塑造轴；主角成长；从废柴到强者的蜕变过程设计（包含挫折、顿悟、突破等关键节点；参考《斗破苍穹》等经典成长线）

要求：
- 每个维度都要有明确的序号、维度名称、核心要素
- 必须包含具体的定义、规则或实现方法
- 适当添加相关案例或参考作品
- 涵盖世界观、角色、情节、文笔、节奏等多个方面
- 内容要实用且具有指导性

${hasKnowledgeBase ? '请参考提供的标签维度知识库内容，从中选择最相关的标签。' : ''}

请确保生成的标签维度专业、详细且实用。输出应该是完整的标签维度列表，每行一个标签维度，不要添加任何额外的解释或描述。`;

    let userPrompt = `根据以下提示生成标签维度：${prompt}`;
    
    // 构建消息数组
    const messages = [
      { role: "system", content: systemPrompt },
    ];
    
    if (tagsContext) {
      messages.push({ role: "user", content: `这是我的标签维度知识库，请参考这些内容：\n\n${tagsContext}` });
    }
    
    if (additionalContext) {
      userPrompt += `\n\n参考资料：\n${additionalContext}`;
    }
    
    messages.push({ role: "user", content: userPrompt });

    // 计算输入token
    const allMessagesContent = messages.map(m => m.content).join('\n');
    const inputTokens = calculateTokens(allMessagesContent);
    console.log(`输入token计算: ${inputTokens}`);
    
    // 预估检查
    const estimatedOutputTokens = Math.min(2000, inputTokens * 1.5);
    if (currentTokens + inputTokens + estimatedOutputTokens > tokenLimit) {
      return new Response(
        JSON.stringify({ error: '本次操作预计会超出token限制，请升级会员计划' }),
        { 
          status: 403, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    console.log('准备调用DeepSeek API生成标签 - 使用deepseek-reasoner模型（R1-0528）');

    // 添加重试机制和超时控制
    let response;
    const maxRetries = 3;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 600000); // 10分钟API超时
        
        console.log(`标签生成第${attempt}次尝试...`);
        
        response = await fetch(API_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${DEEPSEEK_API_KEY}`,
            'User-Agent': 'Supabase-Functions/1.0'
          },
          body: JSON.stringify({
            model: "deepseek-reasoner", // 升级到DeepSeek-R1-0528模型
            messages: messages,
            temperature: 0.7,
            max_tokens: 4000
          }),
          signal: controller.signal
        });
        
        clearTimeout(timeoutId);
        
        if (response.ok) {
          console.log(`标签生成第${attempt}次尝试成功`);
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
    const tagsText = data.choices[0].message.content;
    
    // 处理标签文本，按行分割并清理空行
    const tags = tagsText
      .split('\n')
      .map(tag => tag.trim())
      .filter(tag => tag.length > 0 && !tag.startsWith('---') && !tag.startsWith('###'));

    console.log('标签生成成功:', tags.length, '个标签');

    // 计算输出token
    const outputTokens = calculateTokens(tagsText);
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

    return new Response(
      JSON.stringify({ tags }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('标签AI函数出错:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});
