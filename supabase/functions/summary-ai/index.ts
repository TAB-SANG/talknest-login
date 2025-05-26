
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

// 使用biaoqianDEEPSEEK_API_KEY调用DeepSeek的API
const DEEPSEEK_API_KEY = Deno.env.get('biaoqianDEEPSEEK_API_KEY');
const API_URL = "https://api.deepseek.com/chat/completions";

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
      console.error("摘要生成API密钥未配置 (biaoqianDEEPSEEK_API_KEY)");
      return new Response(
        JSON.stringify({ error: '服务器配置错误: 摘要生成API密钥(biaoqianDEEPSEEK_API_KEY)未设置' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }
    
    console.log('摘要AI函数被调用 - 使用biaoqianDEEPSEEK_API_KEY');
    console.log('API密钥状态:', DEEPSEEK_API_KEY ? '已配置' : '未配置');
    console.log('API密钥前6位:', DEEPSEEK_API_KEY ? DEEPSEEK_API_KEY.substring(0, 6) + '...' : '无');
    
    const { content, lastSummary, userId, summaryPrompt, summaryContext } = await req.json();

    // 验证必要参数
    if (!content || content.trim().length === 0) {
      console.error('内容为空或未提供');
      return new Response(
        JSON.stringify({ error: '内容不能为空' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    // 使用从前端传来的提示词，如果没有则使用默认值
    const systemPrompt = summaryPrompt || `你是一个高效的小说摘要生成器。你的任务是阅读提供的小说内容，创建一个简明扼要的摘要。
    摘要应该捕捉关键情节点、人物发展和主要冲突，同时不泄露关键转折或结局。
    如果提供了之前的摘要，只需要为新的内容生成摘要，无需重复之前已经总结的内容。
    生成的摘要应该为作者继续写作提供足够的上下文信息。`;

    let userPrompt = lastSummary 
      ? `之前的摘要：${lastSummary}\n\n请为以下新的内容生成摘要：\n${content}`
      : `请为以下内容生成摘要：\n${content}`;
      
    // 如果有摘要上下文环境，添加到用户提示中
    if (summaryContext && summaryContext.trim()) {
      userPrompt += `\n\n摘要上下文环境：${summaryContext}`;
      console.log('摘要上下文环境长度:', summaryContext.length);
    } else {
      console.log('未提供摘要上下文环境');
    }

    console.log('准备调用DeepSeek API进行摘要生成');
    console.log('内容长度:', content.length);
    console.log('最后摘要长度:', lastSummary ? lastSummary.length : 0);
    console.log('用户ID:', userId || '未提供');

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
        max_tokens: 1500,
        stream: false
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
    
    if (!data.choices || !data.choices[0] || !data.choices[0].message) {
      console.error('API响应格式错误:', data);
      return new Response(
        JSON.stringify({ error: 'API响应格式错误' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }
    
    const summary = data.choices[0].message.content;
    console.log('摘要生成成功, 长度:', summary.length);

    // 统计字符使用量并记录
    if (userId) {
      try {
        const supabaseUrl = Deno.env.get('SUPABASE_URL');
        const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
        
        if (supabaseUrl && supabaseKey) {
          // 获取当前用户的字符使用情况
          const usageResponse = await fetch(`${supabaseUrl}/rest/v1/character_usage?user_id=eq.${userId}`, {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${supabaseKey}`,
              'apikey': supabaseKey
            }
          });
          
          if (usageResponse.ok) {
            const usageData = await usageResponse.json();
            const currentUsage = usageData && usageData.length > 0 ? usageData[0].total_characters : 0;
            const newTotal = currentUsage + summary.length;
            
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
            
            console.log(`更新用户${userId}的字符使用量: +${summary.length} = ${newTotal}`);
          }
        }
      } catch (usageError) {
        console.error('更新字符使用统计出错:', usageError);
        // 继续执行，不要因为统计错误影响主要功能
      }
    }

    console.log('摘要生成完成');

    return new Response(
      JSON.stringify({ summary }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('摘要AI函数出错:', error);
    return new Response(
      JSON.stringify({ error: `摘要生成失败: ${error.message}` }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});
