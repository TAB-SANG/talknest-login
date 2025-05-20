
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
    const { content, lastSummary, userId, summaryPrompt, summaryContext } = await req.json();

    // 使用从前端传来的提示词，如果没有则使用默认值
    const systemPrompt = summaryPrompt || `你是一个高效的小说摘要生成器。你的任务是阅读提供的小说内容，创建一个简明扼要的摘要。
    摘要应该捕捉关键情节点、人物发展和主要冲突，同时不泄露关键转折或结局。
    如果提供了之前的摘要，只需要为新的内容生成摘要，无需重复之前已经总结的内容。
    生成的摘要应该为作者继续写作提供足够的上下文信息。`;

    let userPrompt = lastSummary 
      ? `之前的摘要：${lastSummary}\n\n请为以下新的内容生成摘要：\n${content}`
      : `请为以下内容生成摘要：\n${content}`;
      
    // 如果有摘要上下文环境，添加到用户提示中
    if (summaryContext) {
      userPrompt += `\n\n摘要上下文环境：${summaryContext}`;
    }

    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${DEEPSEEK_API_KEY}`
      },
      body: JSON.stringify({
        model: "deepseek-reasoner",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ],
        temperature: 0.7,
        max_tokens: 1000
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('DeepSeek API error:', errorData);
      throw new Error(`DeepSeek API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    const summary = data.choices[0].message.content;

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
          
          console.log(`Updated character count for user ${userId}: +${summary.length} = ${newTotal}`);
        }
      } catch (usageError) {
        console.error('Error updating character usage:', usageError);
        // 继续执行，不要因为统计错误影响主要功能
      }
    }

    console.log('Summary generated successfully');

    return new Response(
      JSON.stringify({ summary }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in summary-ai function:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});
