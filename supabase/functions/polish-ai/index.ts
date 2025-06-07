
import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.8';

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
    const apiKey = Deno.env.get('runseDEEPSEEK_API_KEY');
    if (!apiKey) {
      throw new Error('润色AI API密钥未配置');
    }

    const { prompt, originalContent, polishRequirement } = await req.json();

    console.log('润色AI函数被调用');
    console.log('原始内容长度:', originalContent?.length || 0);
    console.log('润色要求长度:', polishRequirement?.length || 0);
    console.log('提示词长度:', prompt?.length || 0);

    // 构建完整的润色提示词
    let fullPrompt = `你是一位专业的小说编辑和文学润色专家。请按照以下要求对小说内容进行润色：

`;

    if (polishRequirement && polishRequirement.trim()) {
      fullPrompt += `润色要求：${polishRequirement}

`;
    }

    if (originalContent && originalContent.trim()) {
      fullPrompt += `需要润色的原始内容：
${originalContent}

`;
    }

    if (prompt && prompt.trim()) {
      fullPrompt += `具体指导：${prompt}

`;
    }

    fullPrompt += `请对以上内容进行专业润色，注意：
首先应该尊重用户的输入的要求内容，然后：
1. 保持原文的核心意思和情节不变
2. 提升文字的表达水平和可读性
3. 优化语言的流畅性和文学性
4. 确保风格统一且符合小说体裁
5. 去ai化

请直接输出润色后的内容，不需要额外说明。`;

    console.log('准备调用DeepSeek API进行润色');
    console.log('完整提示词长度:', fullPrompt.length);

    const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [
          {
            role: 'system',
            content: '你是一位专业的小说润色专家，精通各种文学技巧和表达方式，能够提升文本的文学价值和可读性。'
          },
          {
            role: 'user',
            content: fullPrompt
          }
        ],
        temperature: 0.7,
        max_tokens: 4000,
        stream: false
      }),
    });

    console.log('DeepSeek API响应状态:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('API请求失败:', errorText);
      throw new Error(`润色API调用失败: ${response.status} ${errorText}`);
    }

    const data = await response.json();
    console.log('API响应数据类型:', typeof data);
    console.log('API响应字段:', Object.keys(data));

    const content = data.choices?.[0]?.message?.content || '';
    
    console.log('润色内容生成成功, 长度:', content.length);
    console.log('内容前100字符:', content.substring(0, 100) + '...');

    // 更新用户字符使用量
    try {
      const supabaseUrl = Deno.env.get('SUPABASE_URL');
      const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
      
      if (supabaseUrl && supabaseServiceKey) {
        const supabase = createClient(supabaseUrl, supabaseServiceKey);
        
        // 获取认证用户ID
        const authHeader = req.headers.get('authorization');
        if (authHeader) {
          const token = authHeader.replace('Bearer ', '');
          const { data: userData } = await supabase.auth.getUser(token);
          
          if (userData.user) {
            const { error: updateError } = await supabase.rpc('update_character_usage', {
              user_id: userData.user.id,
              characters_used: content.length
            });
            
            if (updateError) {
              console.error('更新字符使用量失败:', updateError);
            } else {
              console.log(`更新用户${userData.user.id}的字符使用量: +${content.length}`);
            }
          }
        }
      }
    } catch (usageError) {
      console.error('字符使用量统计失败:', usageError);
    }

    console.log('润色内容生成成功');

    return new Response(JSON.stringify({ content }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('润色AI处理失败:', error);
    return new Response(JSON.stringify({ 
      error: error.message || '润色服务暂时不可用' 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
