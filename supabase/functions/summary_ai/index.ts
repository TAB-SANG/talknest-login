import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const openAIApiKey = Deno.env.get('OPENAI_API_KEY');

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
    const { prompt, novelInfo, chapterInfo, contexts } = await req.json();

    // 构建系统提示
    let systemPrompt = '你是一个专业的小说摘要生成助手，能够为小说章节生成高质量的摘要。';
    
    // 构建用户提示
    let userPrompt = prompt;
    
    if (novelInfo || chapterInfo) {
      userPrompt += '\n\n【摘要对象信息】\n';
      if (novelInfo) {
        userPrompt += `小说名称：${novelInfo}\n`;
      }
      if (chapterInfo && chapterInfo.length > 0) {
        const chapterNumbers = chapterInfo.map(name => {
          const match = name.match(/第(\d+)章|第(\d+)话|(\d+)/);
          return match ? (match[1] || match[2] || match[3]) : name;
        });
        if (chapterNumbers.length === 1) {
          userPrompt += `章节范围：第${chapterNumbers[0]}章\n`;
        } else if (chapterNumbers.length > 1) {
          const firstChapter = Math.min(...chapterNumbers.map(n => parseInt(n)).filter(n => !isNaN(n)));
          const lastChapter = Math.max(...chapterNumbers.map(n => parseInt(n)).filter(n => !isNaN(n)));
          userPrompt += `章节范围：第${firstChapter}-第${lastChapter}章\n`;
        }
      }
    }
    
    // 添加上下文内容
    if (contexts && contexts.length > 0) {
      contexts.forEach(ctx => {
        if (ctx.content) {
          userPrompt += `\n【${ctx.name}】\n${ctx.content}\n`;
        }
      });
    }
    
    userPrompt += '\n\n请根据以上信息生成详细的摘要，包括主要情节、关键信息等。';

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openAIApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        max_tokens: 2000,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('OpenAI API error:', errorData);
      throw new Error(`OpenAI API error: ${response.status} - ${errorData.error?.message || 'Unknown error'}`);
    }

    const data = await response.json();
    const generatedText = data.choices[0].message.content;

    // 生成摘要标题
    let generatedTitle = '摘要';
    if (novelInfo && chapterInfo && chapterInfo.length > 0) {
      const chapterNumbers = chapterInfo.map(name => {
        const match = name.match(/第(\d+)章|第(\d+)话|(\d+)/);
        return match ? (match[1] || match[2] || match[3]) : name;
      });
      if (chapterNumbers.length === 1) {
        generatedTitle = `《${novelInfo}》第${chapterNumbers[0]}章摘要`;
      } else if (chapterNumbers.length > 1) {
        const firstChapter = Math.min(...chapterNumbers.map(n => parseInt(n)).filter(n => !isNaN(n)));
        const lastChapter = Math.max(...chapterNumbers.map(n => parseInt(n)).filter(n => !isNaN(n)));
        generatedTitle = `《${novelInfo}》第${firstChapter}-第${lastChapter}章摘要`;
      }
    } else if (novelInfo) {
      generatedTitle = `《${novelInfo}》摘要`;
    }
    
    // 生成带标题的内容
    let finalContent = `# ${generatedTitle}\n\n`;
    if (novelInfo || (chapterInfo && chapterInfo.length > 0)) {
      finalContent += '## 摘要信息\n';
      if (novelInfo) {
        finalContent += `- **小说名称：** ${novelInfo}\n`;
      }
      if (chapterInfo && chapterInfo.length > 0) {
        const chapterNumbers = chapterInfo.map(name => {
          const match = name.match(/第(\d+)章|第(\d+)话|(\d+)/);
          return match ? (match[1] || match[2] || match[3]) : name;
        });
        if (chapterNumbers.length === 1) {
          finalContent += `- **本次生成为：** ${novelInfo}第${chapterNumbers[0]}章\n`;
        } else if (chapterNumbers.length > 1) {
          const firstChapter = Math.min(...chapterNumbers.map(n => parseInt(n)).filter(n => !isNaN(n)));
          const lastChapter = Math.max(...chapterNumbers.map(n => parseInt(n)).filter(n => !isNaN(n)));
          finalContent += `- **本次生成为：** ${novelInfo}第${firstChapter}-第${lastChapter}章\n`;
        }
      }
      finalContent += '\n';
    }
    
    finalContent += '## 内容摘要\n\n' + generatedText;

    return new Response(JSON.stringify({ 
      generatedText: finalContent,
      title: generatedTitle 
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error in summary-ai function:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});