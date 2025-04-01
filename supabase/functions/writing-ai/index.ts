
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const DEEPSEEK_API_KEY = Deno.env.get('DEEPSEEK_API_KEY');
const API_URL = "https://api.deepseek.com/v1/chat/completions";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

/**
 * Edge function for handling AI writing requests
 * Takes a prompt and context, then returns generated content
 */
serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { prompt, context, writingPrompt, writingContext, summary, lastChapter } = await req.json();

    // Log request parameters for debugging
    console.log('Request parameters:', { 
      promptLength: prompt?.length, 
      contextLength: context?.length,
      writingPromptLength: writingPrompt?.length,
      writingContextLength: writingContext?.length,
      summaryLength: summary?.length,
      lastChapterLength: lastChapter?.length
    });

    // Use user-specified system prompt or default
    const systemPrompt = writingPrompt || 
      `你是一个小说写作专家。请根据用户的要求，结合上下文环境，创作高质量的小说内容。确保风格一致，情节流畅，符合用户期望。`;

    // Construct user prompt with all available context
    let userPrompt = `写作要求：${prompt}`;
    
    // Add reference materials if available
    const referenceMaterials = [];
    
    if (summary) {
      referenceMaterials.push(`故事摘要：${summary}`);
    }
    
    if (lastChapter) {
      referenceMaterials.push(`上一章内容：${lastChapter}`);
    }
    
    if (context) {
      referenceMaterials.push(`相关内容：${context}`);
    }
    
    if (writingContext) {
      referenceMaterials.push(`参考资料：${writingContext}`);
    }
    
    // Add all reference materials to the prompt if available
    if (referenceMaterials.length > 0) {
      userPrompt = `${referenceMaterials.join('\n\n')}\n\n${userPrompt}`;
    }

    // Log the final constructed prompts
    console.log('System prompt length:', systemPrompt.length);
    console.log('User prompt length:', userPrompt.length);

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

    console.log('Content generated successfully');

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
