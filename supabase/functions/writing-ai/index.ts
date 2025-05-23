
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

// 使用专门的写作AI密钥
const DEEPSEEK_API_KEY = Deno.env.get('xiezuoDEEPSEEK_API_KEY');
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
      console.error("写作AI密钥未配置");
      return new Response(
        JSON.stringify({ error: '服务器配置错误: 写作AI密钥(xiezuoDEEPSEEK_API_KEY)未设置' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }
    
    console.log('写作AI函数被调用 - 使用xiezuoDEEPSEEK_API_KEY');
    console.log('API密钥状态:', DEEPSEEK_API_KEY ? '已配置' : '未配置');
    console.log('API密钥前6位:', DEEPSEEK_API_KEY ? DEEPSEEK_API_KEY.substring(0, 6) + '...' : '无');

    const requestBody = await req.json();
    const { prompt, summary, lastChapter, userId, writingPrompt, writingContext } = requestBody;
    
    if (!prompt) {
      console.error('请求缺少必要的prompt参数');
      return new Response(
        JSON.stringify({ error: '请提供写作提示词' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }
    
    console.log('请求负载:', {
      promptLength: prompt?.length || 0,
      promptPreview: prompt ? (prompt.substring(0, 50) + "...") : "无",
      summaryLength: summary?.length || 0,
      lastChapterLength: lastChapter?.length || 0,
      userId: userId || "未登录",
      writingPromptProvided: !!writingPrompt,
      writingContextProvided: !!writingContext
    });
    
    // 使用从前端传来的提示词，如果没有则使用默认值
    const systemPrompt = writingPrompt || `你是一个富有创造力的小说写作助手。你的任务是根据用户提供的提示、故事摘要和最后一章的内容，创作出引人入胜的小说章节。
    你的写作应该保持一致的风格和语调，并且与之前的内容自然衔接。
    请注意，你需要继续故事的发展，而不是重写或总结已有的内容。
    请创作出细节丰富、对话生动、情节引人入胜的章节内容。`;

    let userPrompt = `写作提示：${prompt}\n\n`;
    
    if (summary) {
      userPrompt += `故事摘要：${summary}\n\n`;
    }
    
    if (lastChapter) {
      userPrompt += `最后一章内容：${lastChapter}\n\n`;
    }
    
    // 如果有写作上下文环境，添加到用户提示中
    if (writingContext) {
      userPrompt += `写作上下文环境：${writingContext}\n\n`;
    }
    
    userPrompt += "请创作小说的下一章节：";
    
    console.log('准备调用DeepSeek API进行写作');
    console.log('提示词长度:', prompt?.length || 0);
    console.log('摘要长度:', summary?.length || 0);
    console.log('上一章内容长度:', lastChapter?.length || 0);

    // 调用DeepSeek API
    console.log('发送请求到:', API_URL);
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
        temperature: 0.8,
        max_tokens: 2000
      })
    });

    console.log('DeepSeek API响应状态:', response.status);

    if (!response.ok) {
      let errorText;
      try {
        errorText = await response.text();
        console.error('DeepSeek API错误响应:', errorText);
      } catch (e) {
        errorText = '无法获取错误详情';
        console.error('获取错误响应文本失败:', e);
      }
      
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
    console.log('API响应数据类型:', typeof data);
    console.log('API响应字段:', Object.keys(data));

    if (!data.choices || !data.choices[0] || !data.choices[0].message) {
      console.error('API响应格式不符合预期:', data);
      return new Response(
        JSON.stringify({ error: 'API响应格式不符合预期' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }
    
    const content = data.choices[0].message.content;
    console.log('内容生成成功, 长度:', content.length);
    console.log('内容前100字符:', content.substring(0, 100) + '...');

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
          const newTotal = currentUsage + content.length;
          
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
          
          console.log(`更新用户${userId}的字符使用量: +${content.length} = ${newTotal}`);
        } else {
          console.warn('Supabase URL或密钥未配置，跳过字符统计更新');
        }
      } catch (usageError) {
        console.error('更新字符使用统计出错:', usageError);
        // 继续执行，不要因为统计错误影响主要功能
      }
    }

    console.log('章节内容生成成功');

    return new Response(
      JSON.stringify({ content }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('写作AI函数出错:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});
