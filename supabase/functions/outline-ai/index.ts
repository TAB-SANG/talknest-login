
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const DEEPSEEK_API_KEY = Deno.env.get('DEEPSEEK_API_KEY');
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
      console.error("DEEPSEEK_API_KEY is not configured");
      return new Response(
        JSON.stringify({ error: 'DEEPSEEK_API_KEY is not configured in environment' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    console.log("Request received for outline-ai function");
    
    // 解析请求体
    const requestData = await req.json().catch(error => {
      console.error("Failed to parse request JSON:", error);
      return null;
    });
    
    if (!requestData) {
      return new Response(
        JSON.stringify({ error: '无效的请求数据' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }
    
    const { customPrompt, userId, outlinePrompt, outlineContext } = requestData;

    console.log("Request data:", {
      customPromptProvided: !!customPrompt,
      customPromptLength: customPrompt ? customPrompt.length : 0,
      userIdProvided: !!userId,
      outlinePromptProvided: !!outlinePrompt,
      outlineContextProvided: !!outlineContext
    });

    if (!customPrompt || typeof customPrompt !== 'string') {
      console.error("Missing or invalid customPrompt");
      return new Response(
        JSON.stringify({ error: '缺少有效的大纲要求' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    // 使用从前端传来的提示词，如果没有则使用默认值
    const systemPrompt = outlinePrompt || 
      `你是一个小说大纲专家。请根据用户的要求生成一个详细的小说大纲，包括章节安排、主要事件和角色发展。请确保大纲符合用户的要求。`;

    // 构建最终提示词
    const finalPrompt = customPrompt;
    
    // 添加上下文环境，如果存在
    const systemMessage = outlineContext ? 
      systemPrompt + "\n\n上下文环境：\n" + outlineContext :
      systemPrompt;

    console.log("Sending request to DeepSeek API");
    console.log("System message length:", systemMessage.length);
    console.log("Prompt length:", finalPrompt.length);
    
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${DEEPSEEK_API_KEY}`
        },
        body: JSON.stringify({
          model: "deepseek-chat",
          messages: [
            { role: "system", content: systemMessage },
            { role: "user", content: finalPrompt }
          ],
          temperature: 0.7,
          max_tokens: 2000
        })
      });

      console.log("DeepSeek API response status:", response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('DeepSeek API error response:', errorText);
        
        let errorMessage = 'DeepSeek API error';
        try {
          const errorData = JSON.parse(errorText);
          errorMessage = errorData.error?.message || errorData.error || errorMessage;
        } catch (e) {
          // 如果解析失败，使用原始错误文本
          errorMessage = errorText;
        }
        
        return new Response(
          JSON.stringify({ error: `DeepSeek API error: ${errorMessage}` }),
          { 
            status: 500, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
          }
        );
      }

      const data = await response.json();
      const outline = data.choices[0].message.content;

      console.log("Outline generated successfully, length:", outline.length);

      // 统计字符使用量并记录
      if (userId) {
        try {
          const supabaseUrl = Deno.env.get('SUPABASE_URL');
          const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
          
          if (supabaseUrl && supabaseKey) {
            // 获取当前用户的字符使用情况
            console.log(`Getting character usage for user ${userId}`);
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
            console.log(`Updating character usage for user ${userId}: +${outline.length} = ${newTotal}`);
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
            
            console.log(`Updated character count for user ${userId}: +${outline.length} = ${newTotal}`);
          }
        } catch (usageError) {
          console.error('Error updating character usage:', usageError);
          // 继续执行，不要因为统计错误影响主要功能
        }
      }

      return new Response(
        JSON.stringify({ outline }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    } catch (fetchError) {
      console.error('Error calling DeepSeek API:', fetchError);
      return new Response(
        JSON.stringify({ error: `Failed to call DeepSeek API: ${fetchError.message}` }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }
  } catch (error) {
    console.error('Error in outline-ai function:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});
