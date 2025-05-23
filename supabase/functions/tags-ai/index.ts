
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

// 使用专门的标签AI密钥
const DEEPSEEK_API_KEY = Deno.env.get('biaoqianDEEPSEEK_API_KEY');
const API_URL = "https://api.deepseek.com/v1/chat/completions";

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
    
    console.log('标签AI函数被调用 - 使用biaoqianDEEPSEEK_API_KEY');
    console.log('API密钥状态:', DEEPSEEK_API_KEY ? '已配置' : '未配置');
    console.log('API密钥前6位:', DEEPSEEK_API_KEY ? DEEPSEEK_API_KEY.substring(0, 6) + '...' : '无');
    
    const { prompt, tagsContext, tagsPrompt, userId } = await req.json();
    
    // 检查是否包含知识库内容
    const hasKnowledgeBase = tagsContext && tagsContext.includes('# 标签维度知识库');
    console.log('标签维度上下文环境包含知识库:', hasKnowledgeBase);

    // 使用从前端传来的提示词，如果没有则使用默认值
    const systemPrompt = tagsPrompt || `你是一个小说标签维度生成器。你的任务是根据用户提供的提示词，生成16-22个相关的标签维度，这些标签将用于引导AI生成小说内容。
    
    标签维度可以包括但不限于：文学风格、情节类型、情感色彩、场景设定、角色类型、主题元素等。
    
    ${hasKnowledgeBase ? '请参考提供的标签维度知识库内容，从中选择最相关的标签。' : ''}
    
    你的输出应该只包含标签列表，每个标签用逗号分隔，不要添加任何额外的解释或描述。`;

    const userPrompt = `根据以下提示生成标签维度：${prompt}`;
    
    // 构建消息数组
    const messages = [
      { role: "system", content: systemPrompt },
    ];
    
    // 如果有标签维度上下文，添加到消息中
    if (tagsContext) {
      messages.push({ role: "user", content: `这是我的标签维度知识库，请参考这些内容：\n\n${tagsContext}` });
    }
    
    // 添加用户的具体提示
    messages.push({ role: "user", content: userPrompt });

    console.log('发送到DeepSeek的消息数量:', messages.length);
    console.log('提示词长度:', prompt.length);
    console.log('标签上下文长度:', tagsContext ? tagsContext.length : 0);
    
    console.log('准备调用DeepSeek API生成标签');

    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${DEEPSEEK_API_KEY}`
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages: messages,
        temperature: 0.7,
        max_tokens: 500
      })
    });

    console.log('DeepSeek API响应状态:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('DeepSeek API错误响应:', errorText);
      
      let errorMessage = 'DeepSeek API错误';
      try {
        const errorData = JSON.parse(errorText);
        errorMessage = errorData.error?.message || errorData.error || errorMessage;
        console.error('解析的错误信息:', errorMessage);
      } catch (e) {
        errorMessage = errorText || errorMessage;
        console.error('无法解析错误响应:', e);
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
    
    // 处理标签文本，转换为数组
    const tags = tagsText
      .split(',')
      .map(tag => tag.trim())
      .filter(tag => tag.length > 0);

    console.log('标签生成成功:', tags.length, '个标签');

    // 统计字符使用量并记录
    if (userId) {
      try {
        const supabaseUrl = Deno.env.get('SUPABASE_URL');
        const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
        
        if (supabaseUrl && supabaseKey) {
          // 获取当前用户的字符使用情况
          const { data: usageData } = await fetch(`${supabaseUrl}/rest/v1/character_usage?user_id=eq.${userId}`, {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${supabaseKey}`,
              'apikey': supabaseKey
            }
          }).then(res => res.json());
          
          const currentUsage = usageData && usageData.length > 0 ? usageData[0].total_characters : 0;
          const newTotal = currentUsage + tagsText.length;
          
          // 更新字符使用统计
          await fetch(`${supabaseUrl}/rest/v1/character_usage`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${supabaseKey}`,
              'apikey': supabaseKey,
              'Prefer': 'resolution=merge-duplicates'
            },
            body: JSON.stringify({
              user_id: userId,
              total_characters: newTotal,
              updated_at: new Date().toISOString()
            })
          });
          
          console.log(`更新用户${userId}的字符使用量: +${tagsText.length} = ${newTotal}`);
        }
      } catch (usageError) {
        console.error('更新字符使用统计出错:', usageError);
        // 继续执行，不要因为统计错误影响主要功能
      }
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
