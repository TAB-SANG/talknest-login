
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1'
import { OpenAIStream, StreamingTextResponse } from 'https://esm.sh/ai'
import { ChatCompletionRequestMessage } from 'https://esm.sh/openai@4.32.0'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const reqData = await req.json()
    const { prompt, userId, outlinePrompt, outlineContext } = reqData

    // 获取OpenAI API密钥 
    const openAiApiKey = Deno.env.get('DEEPSEEK_API_KEY') || Deno.env.get('OPENAI_API_KEY') || Deno.env.get('XAI_API_KEY')

    if (!openAiApiKey) {
      return new Response(
        JSON.stringify({ error: '缺少 API 密钥设置' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      )
    }

    // 构建消息
    const messages: ChatCompletionRequestMessage[] = [
      {
        role: 'system',
        content: outlinePrompt || '你是一个小说大纲专家，请根据用户的要求创作一个结构清晰的小说大纲，包含主要章节和每章的关键情节。',
      },
    ]

    // 添加上下文内容（如果有）
    if (outlineContext && outlineContext.trim()) {
      messages.push({
        role: 'system',
        content: `以下是大纲创作的背景知识和参考资料，你可以参考这些内容进行创作：\n\n${outlineContext}`,
      })
    }

    // 添加用户提示
    messages.push({
      role: 'user',
      content: prompt,
    })

    // 调用OpenAI API
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${openAiApiKey}`,
      },
      method: 'POST',
      body: JSON.stringify({
        model: 'gpt-4o',
        messages,
        temperature: 0.7,
        max_tokens: 2000,
      }),
    })

    const responseData = await response.json()

    if (responseData.error) {
      throw new Error(responseData.error.message)
    }

    const content = responseData.choices[0].message.content

    // 提取标题和内容
    let title = '新大纲'
    let outlineContent = content

    // 尝试从内容中提取标题
    const titleMatch = content.match(/^#\s+(.+?)(?:\n|$)/) || 
                     content.match(/^《(.+?)》/) || 
                     content.match(/^标题[:：]\s*(.+?)(?:\n|$)/) ||
                     content.match(/^(.+?)(?:\n|$)/)
                     
    if (titleMatch && titleMatch[1]) {
      title = titleMatch[1].trim().replace(/^[《""]|[》""]$/g, '')
      // 从内容中去除标题行
      outlineContent = content.replace(titleMatch[0], '').trim()
    }

    // 更新用户字符使用配额
    if (userId) {
      const supabaseAdmin = createClient(
        Deno.env.get('SUPABASE_URL') || '',
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || ''
      )
      
      await supabaseAdmin.rpc('add_character_quota', {
        user_id: userId,
        char_count: content.length,
      })
    }

    return new Response(
      JSON.stringify({ title, content: outlineContent }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    console.error('大纲生成错误:', error)
    return new Response(
      JSON.stringify({ error: error.message || '生成大纲时发生错误' }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    )
  }
})
