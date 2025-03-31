
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1';

const XAI_API_KEY = Deno.env.get('XAI_API_KEY');
const API_URL = "https://api.x.ai/v1/chat/completions";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Create a Supabase client
const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
const supabase = createClient(supabaseUrl, supabaseKey);

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { prompt } = await req.json();

    // Fetch knowledge base data for context
    console.log('Fetching knowledge base data for context...');
    const { data: knowledgeData, error: knowledgeError } = await supabase
      .from('knowledge_base')
      .select('axis, tag, explanation')
      .limit(100); // Limit to avoid too much context

    if (knowledgeError) {
      console.error('Error fetching knowledge base:', knowledgeError);
      throw new Error(`Error fetching knowledge base: ${knowledgeError.message}`);
    }

    // Format knowledge base for context
    let knowledgeContext = '';
    if (knowledgeData && knowledgeData.length > 0) {
      knowledgeContext = '参考以下标签维度知识：\n';
      knowledgeData.forEach((item, index) => {
        knowledgeContext += `${index + 1}. 轴: ${item.axis}, 标签: ${item.tag}, 解释: ${item.explanation || '无'}\n`;
      });
    }

    // Prepare the prompt for the tag dimensions AI
    const systemPrompt = `你是一个精确的小说标签维度分析专家。你的任务是根据用户提供的提示，分析并生成相关的小说标签维度。
    
    ${knowledgeContext}
    
    你应该生成16-22个标签，这些标签应该覆盖小说的各个方面，如：
    - 流派（如奇幻、科幻、悬疑等）
    - 人物特点（如坚强、聪明、反叛等）
    - 情节元素（如冒险、复仇、成长等）
    - 写作风格（如紧凑、诗意、幽默等）
    - 主题（如友谊、背叛、救赎等）
    
    请以简洁的标签形式返回，每个标签应该是1-3个词。标签之间用逗号分隔。`;

    const userPrompt = `请根据以下提示，生成小说的标签维度：${prompt}`;

    console.log('Sending request to X.AI API...');
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${XAI_API_KEY}`
      },
      body: JSON.stringify({
        model: "grok-1",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ],
        temperature: 0.7,
        max_tokens: 500
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('X.AI API error:', errorData);
      throw new Error(`X.AI API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    const tagsText = data.choices[0].message.content;
    
    // Parse the tags from the response
    const tags = tagsText.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0);

    console.log('Tags generated successfully:', tags);

    return new Response(
      JSON.stringify({ tags }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in tags-ai function:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});
