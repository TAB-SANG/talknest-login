import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Loader2, CheckCircle, XCircle, ExternalLink } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { V2Layout } from "@/components/v2/layout/V2Layout";

interface TestResult {
  success: boolean;
  url?: string;
  markdown?: string;
  markdownLength?: number;
  linksCount?: number;
  links?: string[];
  metadata?: {
    title?: string;
    description?: string;
    language?: string;
    sourceURL?: string;
  };
  error?: string;
  rawResponse?: any;
}

const TestFirecrawl = () => {
  const [url, setUrl] = useState('https://fanqienovel.com/rank');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<TestResult | null>(null);

  const handleTest = async () => {
    setIsLoading(true);
    setResult(null);

    try {
      console.log('Testing Firecrawl with URL:', url);
      
      const { data, error } = await supabase.functions.invoke('test-firecrawl', {
        body: { url },
      });

      if (error) {
        console.error('Function error:', error);
        setResult({ success: false, error: error.message });
      } else {
        console.log('Test result:', data);
        setResult(data);
      }
    } catch (err) {
      console.error('Error:', err);
      setResult({ 
        success: false, 
        error: err instanceof Error ? err.message : 'Unknown error' 
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <V2Layout>
      <div className="p-6 max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Firecrawl 抓取测试</h1>
          <p className="text-muted-foreground mt-1">
            测试 Firecrawl API 是否能成功抓取番茄小说网
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>测试配置</CardTitle>
            <CardDescription>输入要抓取的 URL，点击测试按钮开始测试</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://fanqienovel.com/rank"
                className="flex-1"
              />
              <Button onClick={handleTest} disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    抓取中...
                  </>
                ) : (
                  '开始测试'
                )}
              </Button>
            </div>

            <div className="space-y-2">
              <p className="text-xs text-muted-foreground">排行榜页面:</p>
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
              
              <p className="text-xs text-muted-foreground mt-3">小说详情页 (测试):</p>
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
                  onClick={() => setUrl('https://fanqienovel.com/page/7229284erta095190')}
                >
                  小说详情页2
                </Button>
              </div>
              
              <p className="text-xs text-muted-foreground mt-3">章节内容页 (测试):</p>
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
                  <>
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    抓取成功
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5 text-red-500" />
                    抓取失败
                  </>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {result.error && (
                <div className="p-3 bg-destructive/10 text-destructive rounded-md">
                  {result.error}
                </div>
              )}

              {result.success && (
                <>
                  {/* 基本信息 */}
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">URL:</span>
                      <span className="ml-2 font-mono">{result.url}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Markdown 长度:</span>
                      <span className="ml-2 font-mono">{result.markdownLength} 字符</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">发现链接数:</span>
                      <span className="ml-2 font-mono">{result.linksCount}</span>
                    </div>
                    {result.metadata?.title && (
                      <div>
                        <span className="text-muted-foreground">页面标题:</span>
                        <span className="ml-2">{result.metadata.title}</span>
                      </div>
                    )}
                  </div>

                  {/* 发现的链接 */}
                  {result.links && result.links.length > 0 && (
                    <div>
                      <h4 className="font-medium mb-2">发现的链接 (前20个)</h4>
                      <ScrollArea className="h-48 border rounded-md p-2">
                        <div className="space-y-1">
                          {result.links.map((link, index) => (
                            <div key={index} className="flex items-center gap-2 text-xs">
                              <ExternalLink className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                              <a 
                                href={link} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="text-primary hover:underline truncate"
                              >
                                {link}
                              </a>
                            </div>
                          ))}
                        </div>
                      </ScrollArea>
                    </div>
                  )}

                  {/* Markdown 内容预览 */}
                  {result.markdown && (
                    <div>
                      <h4 className="font-medium mb-2">Markdown 内容预览</h4>
                      <ScrollArea className="h-64 border rounded-md p-3">
                        <pre className="text-xs whitespace-pre-wrap font-mono">
                          {result.markdown.slice(0, 5000)}
                          {result.markdown.length > 5000 && '...(内容已截断)'}
                        </pre>
                      </ScrollArea>
                    </div>
                  )}

                  {/* 原始响应 */}
                  <details className="text-sm">
                    <summary className="cursor-pointer text-muted-foreground hover:text-foreground">
                      查看原始响应 (调试用)
                    </summary>
                    <ScrollArea className="h-48 mt-2 border rounded-md p-2">
                      <pre className="text-xs whitespace-pre-wrap">
                        {JSON.stringify(result.rawResponse, null, 2)}
                      </pre>
                    </ScrollArea>
                  </details>
                </>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </V2Layout>
  );
};

export default TestFirecrawl;
