
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.7.1";

// 统一使用DEEPSEEK_API_KEY作为API密钥的变量名，优先使用DEEPSEEK_OUTLINE_API_KEY
const DEEPSEEK_API_KEY = Deno.env.get('DEEPSEEK_OUTLINE_API_KEY') || Deno.env.get('DEEPSEEK_API_KEY');
const API_URL = "https://api.deepseek.com/v1/chat/completions";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // 处理CORS预检请求
  if (req.method === 'OPTIONS') {
    console.log("处理CORS预检请求");
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log("大纲AI边缘函数被调用 - 使用DEEPSEEK_API_KEY");
    
    if (!DEEPSEEK_API_KEY) {
      console.error("DEEPSEEK_API_KEY环境变量未配置");
      return new Response(
        JSON.stringify({ error: 'DeepSeek API密钥未在环境中配置' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    console.log("DEEPSEEK_API_KEY状态:", DEEPSEEK_API_KEY ? "已设置" : "未设置");
    
    // 解析请求体
    const requestData = await req.json().catch(error => {
      console.error("解析请求JSON失败:", error);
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

    console.log("收到的请求数据:", {
      customPromptProvided: !!customPrompt,
      customPromptLength: customPrompt ? customPrompt.length : 0,
      userIdProvided: !!userId,
      outlinePromptProvided: !!outlinePrompt,
      outlineContextProvided: !!outlineContext
    });

    if (!customPrompt || typeof customPrompt !== 'string') {
      console.error("缺少或无效的customPrompt");
      return new Response(
        JSON.stringify({ error: '缺少有效的大纲要求' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    // 验证授权 - 简化验证过程，避免过于严格的检查
    console.log("验证用户授权");
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      console.error("缺少Authorization头");
      return new Response(
        JSON.stringify({ error: '未提供授权信息' }),
        { 
          status: 401, 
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

    console.log("发送请求到DeepSeek API");
    console.log("系统消息长度:", systemMessage.length);
    console.log("提示词长度:", finalPrompt.length);
    console.log("API URL:", API_URL);
    
    try {
      console.log("调用DeepSeek API开始");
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
      console.log("调用DeepSeek API完成");

      console.log("DeepSeek API响应状态:", response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('DeepSeek API错误响应:', errorText);
        
        let errorMessage = 'DeepSeek API错误';
        try {
          const errorData = JSON.parse(errorText);
          errorMessage = errorData.error?.message || errorData.error || errorMessage;
        } catch (e) {
          // 如果解析失败，使用原始错误文本
          errorMessage = errorText;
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

      console.log("大纲生成成功，长度:", outline.length);

      // 统计字符使用量并记录
      if (userId) {
        try {
          console.log("准备更新用户字符使用统计");
          const supabaseUrl = Deno.env.get('SUPABASE_URL');
          const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
          
          if (supabaseUrl && supabaseKey) {
            console.log("初始化Supabase客户端");
            const supabase = createClient(supabaseUrl, supabaseKey);
            
            // 获取当前用户的字符使用情况
            console.log(`获取用户${userId}的字符使用情况`);
            
            const { data: usageData, error: fetchError } = await supabase
              .from('character_usage')
              .select()
              .eq('user_id', userId)
              .maybeSingle();
              
            if (fetchError) {
              console.error("获取字符用量出错:", fetchError);
            }
            
            const currentUsage = usageData?.total_characters || 0;
            const newTotal = currentUsage + outline.length;
            
            // 更新字符使用统计
            console.log(`更新用户${userId}的字符使用量: +${outline.length} = ${newTotal}`);
            
            const { error: updateError } = await supabase
              .from('character_usage')
              .upsert({
                user_id: userId,
                total_characters: newTotal,
                updated_at: new Date().toISOString()
              });
              
            if (updateError) {
              console.error("更新字符用量出错:", updateError);
            } else {
              console.log(`更新了用户${userId}的字符计数: +${outline.length} = ${newTotal}`);
            }
          } else {
            console.error("缺少Supabase环境变量");
          }
        } catch (usageError) {
          console.error('更新字符使用统计出错:', usageError);
          // 继续执行，不要因为统计错误影响主要功能
        }
      }

      return new Response(
        JSON.stringify({ outline }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    } catch (fetchError) {
      console.error('调用DeepSeek API出错:', fetchError);
      return new Response(
        JSON.stringify({ error: `调用DeepSeek API失败: ${fetchError.message}` }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }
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
