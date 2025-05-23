
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

// 使用专门的大纲AI密钥
const DEEPSEEK_API_KEY = Deno.env.get('dagangDEEPSEEK_API_KEY');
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
      console.error("大纲生成API密钥未配置");
      return new Response(
        JSON.stringify({ error: '服务器配置错误: 大纲生成API密钥(dagangDEEPSEEK_API_KEY)未设置' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }
    
    console.log('大纲AI函数被调用 - 使用dagangDEEPSEEK_API_KEY');
    console.log('API密钥状态:', DEEPSEEK_API_KEY ? '已配置' : '未配置');
    console.log('API密钥前6位:', DEEPSEEK_API_KEY ? DEEPSEEK_API_KEY.substring(0, 6) + '...' : '无');

    const { customPrompt, userId, outlinePrompt, outlineContext } = await req.json();
    
    // 使用从前端传来的提示词，如果没有则使用默认值
    const systemPrompt = outlinePrompt || `你是一个小说大纲生成专家。你将根据用户的需求，创建出完整且详细的小说大纲。
    大纲应该包含清晰的章节结构、主要情节点、人物发展轨迹和主题元素。
    使用户能够根据此大纲轻松地展开小说创作。`;

    let userPrompt = `请根据以下要求生成小说大纲：\n${customPrompt}`;
    
    // 如果有大纲上下文环境，添加到用户提示中
    if (outlineContext) {
      userPrompt += `\n\n大纲上下文环境：${outlineContext}`;
    }
    
    console.log('准备调用DeepSeek API生成大纲');
    console.log('自定义提示词长度:', customPrompt.length);
    
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${DEEPSEEK_API_KEY}`
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ],
        temperature: 0.7,
        max_tokens: 2000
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
    const outline = data.choices[0].message.content;
    console.log('大纲生成成功, 长度:', outline.length);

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
          const newTotal = currentUsage + outline.length;
          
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
          
          console.log(`更新用户${userId}的字符使用量: +${outline.length} = ${newTotal}`);
        }
      } catch (usageError) {
        console.error('更新字符使用统计出错:', usageError);
        // 继续执行，不要因为统计错误影响主要功能
      }
    }

    console.log('大纲生成成功');

    return new Response(
      JSON.stringify({ outline }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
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
