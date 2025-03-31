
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
    const { prompt, summary, lastChapter } = await req.json();

    // Prepare the prompt for the writing AI
    const systemPrompt = `你是一个富有创造力的小说写作助手。你的任务是根据用户提供的提示、故事摘要和最后一章的内容，创作出引人入胜的小说章节。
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
    
    userPrompt += "请创作小说的下一章节：";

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

    if (!response.ok) {
      const errorData = await response.json();
      console.error('DeepSeek API error:', errorData);
      throw new Error(`DeepSeek API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    const content = data.choices[0].message.content;

    console.log('Chapter content generated successfully');

    return new Response(
      JSON.stringify({ content }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in writing-ai function:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});
