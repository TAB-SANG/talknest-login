import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.8';

// 使用素材AI密钥
const DEEPSEEK_API_KEY = Deno.env.get('SUCAI_DEEPSEEK_API_KEY');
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
      console.error("素材生成API密钥未配置");
      return new Response(
        JSON.stringify({ error: '服务器配置错误: 素材生成API密钥(SUCAI_DEEPSEEK_API_KEY)未设置' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }
    
    console.log('素材AI函数被调用 - 使用DeepSeek-R1-0528 reasoner模型');

    const { prompt, materialType, userId, additionalContext } = await req.json();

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

    // 根据素材类型构建不同的系统提示词
    let systemPrompt = '';
    
    switch (materialType) {
      case 'character':
        systemPrompt = `你是一个专业的小说人物设定专家。你将创建详细、立体的人物角色设定，包括：
1. 基本信息（姓名、年龄、职业、外貌特征）
2. 性格特点和心理特征
3. 背景故事和经历
4. 人际关系和社会地位
5. 技能特长和弱点
6. 行为习惯和说话方式
7. 核心冲突和成长轨迹
        
生成的人物设定应该生动有趣，有血有肉，能为故事情节发展提供丰富的素材。`;
        break;
        
      case 'worldbuilding':
        systemPrompt = `你是一个专业的世界观构建专家。你将创建详细的虚构世界设定，包括：
1. 地理环境和气候条件
2. 历史背景和重大事件
3. 社会制度和政治结构
4. 经济体系和贸易往来
5. 文化传统和宗教信仰
6. 科技水平或魔法体系
7. 种族分布和语言文字
8. 重要地点和标志性建筑
        
生成的世界观应该逻辑严密，内容丰富，能为故事提供坚实的设定基础。`;
        break;
        
      case 'plot':
        systemPrompt = `你是一个专业的情节设计专家。你将创建引人入胜的故事情节，包括：
1. 核心冲突和矛盾
2. 情节发展的起承转合
3. 关键转折点和高潮设计
4. 人物关系的变化和发展
5. 悬念设置和伏笔安排
6. 情感线索的穿插
7. 意外事件和突发状况
        
生成的情节应该逻辑合理，节奏紧凑，能够吸引读者持续阅读。`;
        break;
        
      case 'dialogue':
        systemPrompt = `你是一个专业的对话写作专家。你将创建生动自然的人物对话，包括：
1. 符合人物性格的说话方式
2. 推进情节发展的对话内容
3. 体现人物关系的语言交流
4. 营造氛围的对话环境
5. 展现人物内心的台词设计
6. 冲突激化的争论对话
7. 情感表达的深层交流
        
生成的对话应该自然流畅，个性鲜明，能够有效推动故事发展。`;
        break;
        
      default:
        systemPrompt = `你是一个专业的创意写作素材生成专家。你将根据用户需求创建高质量的写作素材，内容应该：
1. 具有创新性和独特性
2. 逻辑严密，细节丰富
3. 符合小说创作的需要
4. 能够启发作者的创作灵感
5. 提供具体可用的创作元素
        
生成的素材应该实用且富有创意，能为小说创作提供有力支持。`;
    }

    let userPrompt = `请根据以下要求生成${materialType === 'character' ? '人物' : materialType === 'worldbuilding' ? '世界观' : materialType === 'plot' ? '情节' : materialType === 'dialogue' ? '对话' : '创作'}素材：

${prompt}`;
    
    if (additionalContext) {
      userPrompt += `\n\n参考资料：\n${additionalContext}`;
    }
    
    // 计算输入token
    const inputTokens = calculateTokens(systemPrompt + userPrompt);
    console.log(`输入token计算: ${inputTokens}`);
    
    // 预估检查
    const estimatedOutputTokens = Math.min(3000, inputTokens * 2);
    if (currentTokens + inputTokens + estimatedOutputTokens > tokenLimit) {
      return new Response(
        JSON.stringify({ error: '本次操作预计会超出token限制，请升级会员计划' }),
        { 
          status: 403, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }
    
    console.log('准备调用DeepSeek API生成素材 - 使用deepseek-reasoner模型（R1-0528）');
    
    // 添加重试机制和超时控制
    let response;
    const maxRetries = 3;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 600000); // 10分钟API超时
        
        console.log(`素材生成第${attempt}次尝试...`);
        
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
          console.log(`素材生成第${attempt}次尝试成功`);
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
    const material = data.choices[0].message.content;
    
    // 计算输出token
    const outputTokens = calculateTokens(material);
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

    console.log('素材生成成功, 长度:', material.length);

    return new Response(
      JSON.stringify({ material }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('素材AI函数出错:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});