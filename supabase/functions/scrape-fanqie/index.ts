const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { url } = await req.json();
    const targetUrl = url || 'https://fanqienovel.com/rank';

    console.log('Scraping URL:', targetUrl);

    // 模拟浏览器请求
    const response = await fetch(targetUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
        'Cache-Control': 'no-cache',
        'Referer': 'https://fanqienovel.com/',
      },
    });

    if (!response.ok) {
      console.error('Request failed:', response.status, response.statusText);
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: `请求失败: ${response.status}`,
          statusText: response.statusText 
        }),
        { status: response.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const html = await response.text();
    console.log('HTML length:', html.length);
    
    // 提取页面标题
    const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
    const title = titleMatch ? titleMatch[1] : '未找到标题';
    
    // 提取所有链接
    const linkMatches = html.matchAll(/href="([^"]+)"/g);
    const links = [...linkMatches].map(m => m[1]).filter(l => l.startsWith('/')).slice(0, 50);
    
    // 尝试提取小说ID（/page/数字格式）
    const novelMatches = html.matchAll(/\/page\/(\d+)/g);
    const novelIds = [...new Set([...novelMatches].map(m => m[1]))];
    
    // 尝试提取章节ID（/reader/数字格式）
    const chapterMatches = html.matchAll(/\/reader\/(\d+)/g);
    const chapterIds = [...new Set([...chapterMatches].map(m => m[1]))];
    
    // 提取小说标题（从常见的HTML结构中）
    const novelTitleMatches = html.matchAll(/<h1[^>]*>([^<]+)<\/h1>/g);
    const novelTitles = [...novelTitleMatches].map(m => m[1].trim());
    
    // 提取meta描述
    const descMatch = html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']+)["']/i);
    const description = descMatch ? descMatch[1] : '';

    console.log('Extracted:', { title, novelIds: novelIds.length, chapterIds: chapterIds.length });

    return new Response(
      JSON.stringify({
        success: true,
        url: targetUrl,
        title,
        description,
        htmlLength: html.length,
        linksCount: links.length,
        links: links.slice(0, 30),
        novelIds: novelIds.slice(0, 30),
        chapterIds: chapterIds.slice(0, 30),
        novelTitles,
        // 返回HTML片段用于调试
        htmlPreview: html.substring(0, 5000),
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Scraping error:', error);
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
