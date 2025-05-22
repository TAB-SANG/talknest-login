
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

    const { rules, customPrompt, userId, outlinePrompt, outlineContext } = await req.json();

    // 使用从前端传来的提示词，如果没有则使用默认值
    const systemPrompt = outlinePrompt || 
      `你是一个小说大纲专家。请根据提供的大纲规则生成一个详细的小说大纲，包括章节安排、主要事件和角色发展。请确保大纲符合所有规则要求。`;

    // 构建提示词
    const rulesText = rules.map(rule => {
      let ruleText = `${rule.rule_name}(参数: ${rule.parameters.join(', ')}): ${rule.explanation || ''}`;
      
      // 添加新增的字段
      if (rule.purpose) ruleText += `\n用处: ${rule.purpose}`;
      if (rule.content) ruleText += `\n内容: ${rule.content}`;
      if (rule.chapter_cycle) ruleText += `\n章节周期: ${rule.chapter_cycle}`;
      if (rule.placement) ruleText += `\n放置位置: ${rule.placement}`;
      if (rule.reader_attraction) ruleText += `\n如何吸引读者: ${rule.reader_attraction}`;
      if (rule.novel_types) ruleText += `\n适用小说类别: ${rule.novel_types}`;
      
      return ruleText;
    }).join('\n\n');
    
    const userPrompt = `请根据以下大纲规则生成一个详细的小说大纲：\n\n${rulesText}`;
    
    // 如果有自定义提示，添加到用户提示中
    const finalPrompt = customPrompt 
      ? `${userPrompt}\n\n额外要求：${customPrompt}`
      : userPrompt;

    console.log("Sending request to DeepSeek API with prompt length:", finalPrompt.length);
    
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
            { role: "system", content: systemPrompt },
            { role: "user", content: finalPrompt }
          ],
          temperature: 0.7,
          max_tokens: 2000
        })
      });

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
            
            console.log(`Updated character count for user ${userId}: +${outline.length} = ${newTotal}`);
          }
        } catch (usageError) {
          console.error('Error updating character usage:', usageError);
          // 继续执行，不要因为统计错误影响主要功能
        }
      }

      console.log('Outline generated successfully');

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
