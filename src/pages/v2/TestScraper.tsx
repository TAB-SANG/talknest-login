import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, Search, ExternalLink, CheckCircle, XCircle, Bug } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { V2Layout } from '@/components/v2/layout/V2Layout';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

interface ScrapeResult {
  success: boolean;
  url?: string;
  title?: string;
  description?: string;
  htmlLength?: number;
  linksCount?: number;
  links?: string[];
  novelIds?: string[];
  chapterIds?: string[];
  novelTitles?: string[];
  htmlPreview?: string;
  error?: string;
  statusText?: string;
}

const TestScraper = () => {
  const [url, setUrl] = useState('https://fanqienovel.com/rank');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ScrapeResult | null>(null);
  const [showRawHtml, setShowRawHtml] = useState(false);

  const handleTest = async () => {
    if (!url) return;
    
    setLoading(true);
    setResult(null);

    try {
      const { data, error } = await supabase.functions.invoke('scrape-fanqie', {
        body: { url }
      });

      if (error) {
        setResult({
          success: false,
          error: error.message
        });
      } else {
        setResult(data);
      }
    } catch (err: any) {
      setResult({
        success: false,
        error: err.message || '未知错误'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <V2Layout>
      <div className="container mx-auto p-6 max-w-4xl space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bug className="h-5 w-5" />
              自建爬虫测试
            </CardTitle>
            <CardDescription>
              测试自建的番茄小说网页抓取功能（免费，无需 API Key）
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="输入要抓取的URL"
                className="flex-1"
              />
              <Button onClick={handleTest} disabled={loading || !url}>
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Search className="h-4 w-4" />
                )}
                <span className="ml-2">抓取</span>
              </Button>
            </div>

            <div className="space-y-3">
              <p className="text-xs text-muted-foreground font-medium">排行榜页面:</p>
              <div className="flex gap-2 flex-wrap">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setUrl('https://fanqienovel.com/rank')}
                >
                  排行榜首页
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setUrl('https://fanqienovel.com/rank/1_2_0')}
                >
                  男频-西方奇幻
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setUrl('https://fanqienovel.com/rank/2_1_0')}
                >
                  女频-古风世情
                </Button>
              </div>
              
              <p className="text-xs text-muted-foreground font-medium">小说详情页:</p>
              <div className="flex gap-2 flex-wrap">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setUrl('https://fanqienovel.com/page/7143038691944959011')}
                >
                  小说详情页1
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setUrl('https://fanqienovel.com/page/7368560938437857316')}
                >
                  小说详情页2
                </Button>
              </div>
              
              <p className="text-xs text-muted-foreground font-medium">章节内容页:</p>
              <div className="flex gap-2 flex-wrap">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setUrl('https://fanqienovel.com/reader/7143038691944959011')}
                >
                  章节阅读页
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {result && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {result.success ? (
                  <CheckCircle className="h-5 w-5 text-green-500" />
                ) : (
                  <XCircle className="h-5 w-5 text-red-500" />
                )}
                抓取结果
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {result.success ? (
                <>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">URL:</span>
                      <p className="font-mono text-xs break-all">{result.url}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">页面标题:</span>
                      <p className="font-medium">{result.title}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">HTML长度:</span>
                      <p>{result.htmlLength?.toLocaleString()} 字符</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">链接数量:</span>
                      <p>{result.linksCount}</p>
                    </div>
                  </div>

                  {result.description && (
                    <div>
                      <span className="text-sm text-muted-foreground">Meta描述:</span>
                      <p className="text-sm mt-1 p-2 bg-muted rounded">{result.description}</p>
                    </div>
                  )}

                  {result.novelIds && result.novelIds.length > 0 && (
                    <div>
                      <span className="text-sm text-muted-foreground">
                        提取的小说ID ({result.novelIds.length}):
                      </span>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {result.novelIds.map((id, i) => (
                          <Badge key={i} variant="secondary" className="font-mono text-xs">
                            {id}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {result.chapterIds && result.chapterIds.length > 0 && (
                    <div>
                      <span className="text-sm text-muted-foreground">
                        提取的章节ID ({result.chapterIds.length}):
                      </span>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {result.chapterIds.map((id, i) => (
                          <Badge key={i} variant="outline" className="font-mono text-xs">
                            {id}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {result.novelTitles && result.novelTitles.length > 0 && (
                    <div>
                      <span className="text-sm text-muted-foreground">
                        提取的小说标题:
                      </span>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {result.novelTitles.map((title, i) => (
                          <Badge key={i} variant="default" className="text-xs">
                            {title}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {result.links && result.links.length > 0 && (
                    <Collapsible>
                      <CollapsibleTrigger asChild>
                        <Button variant="ghost" size="sm" className="w-full justify-start">
                          <ExternalLink className="h-4 w-4 mr-2" />
                          查看提取的链接 ({result.links.length})
                        </Button>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <div className="mt-2 p-2 bg-muted rounded max-h-48 overflow-auto">
                          {result.links.map((link, i) => (
                            <div key={i} className="text-xs font-mono text-muted-foreground">
                              {link}
                            </div>
                          ))}
                        </div>
                      </CollapsibleContent>
                    </Collapsible>
                  )}

                  <Collapsible open={showRawHtml} onOpenChange={setShowRawHtml}>
                    <CollapsibleTrigger asChild>
                      <Button variant="outline" size="sm" className="w-full">
                        {showRawHtml ? '隐藏' : '显示'} HTML 预览
                      </Button>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <pre className="mt-2 p-3 bg-muted rounded text-xs overflow-auto max-h-96 whitespace-pre-wrap break-all">
                        {result.htmlPreview}
                      </pre>
                    </CollapsibleContent>
                  </Collapsible>
                </>
              ) : (
                <div className="text-red-500">
                  <p className="font-medium">抓取失败</p>
                  <p className="text-sm mt-1">{result.error}</p>
                  {result.statusText && (
                    <p className="text-sm text-muted-foreground">{result.statusText}</p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </V2Layout>
  );
};

export default TestScraper;
