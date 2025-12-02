import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { Loader2, TrendingUp, DollarSign, Zap } from 'lucide-react';
import { toast } from 'sonner';

interface TokenUsage {
  total_tokens: number;
}

interface TokenLog {
  function_name: string;
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
  total_cost: number;
  created_at: string;
}

interface Pricing {
  input_price: number;
  output_price: number;
  markup_percentage: number;
}

export const TokenUsageStats = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [totalTokens, setTotalTokens] = useState(0);
  const [tokenLimit, setTokenLimit] = useState(500000);
  const [recentLogs, setRecentLogs] = useState<TokenLog[]>([]);
  const [pricing, setPricing] = useState<Pricing | null>(null);
  const [totalCost, setTotalCost] = useState(0);

  const loadData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // 获取总token使用量
      const { data: tokenData } = await supabase
        .from('token_usage')
        .select('total_tokens')
        .eq('user_id', user.id)
        .single();

      setTotalTokens(tokenData?.total_tokens || 0);

      // 获取token限制
      const { data: profileData } = await supabase
        .from('profiles')
        .select('words_quota')
        .eq('id', user.id)
        .single();

      setTokenLimit(profileData?.words_quota || 500000);

      // 获取最近的使用日志（最近20条）
      const { data: logsData } = await supabase
        .from('token_usage_logs' as any)
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(20);

      setRecentLogs((logsData as any) || []);

      // 计算总费用
      const cost = ((logsData as any) || []).reduce((sum: number, log: any) => sum + Number(log.total_cost || 0), 0);
      setTotalCost(cost);

      // 获取当前价格配置
      const { data: pricingData } = await supabase.rpc('get_active_pricing' as any);
      if (pricingData && Array.isArray(pricingData) && pricingData.length > 0) {
        setPricing(pricingData[0] as any);
      }
    } catch (error: any) {
      console.error('加载Token统计失败:', error);
      toast.error('加载失败: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (isLoading) {
    return (
      <Card>
        <CardContent className="pt-6 flex items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  const usagePercentage = (totalTokens / tokenLimit) * 100;
  const functionNameMap: Record<string, string> = {
    xiaoshuochuangzuo_ai: '小说创作',
    runse_ai: '润色',
    dagang_ai: '大纲',
    xigang_ai: '卷岗',
    zhanggang_ai: '章纲',
    fangxie_ai: '仿写',
    jiaodui_ai: '校对',
    sucai_ai: '素材',
    summary_ai: '摘要'
  };

  return (
    <div className="space-y-4">
      {/* 概览卡片 */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">总Token消耗</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalTokens.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              限额: {tokenLimit.toLocaleString()} ({usagePercentage.toFixed(1)}%)
            </p>
            <div className="mt-2 h-2 w-full bg-secondary rounded-full overflow-hidden">
              <div 
                className="h-full bg-primary transition-all"
                style={{ width: `${Math.min(usagePercentage, 100)}%` }}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">累计费用</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">¥{totalCost.toFixed(4)}</div>
            <p className="text-xs text-muted-foreground">
              基于DeepSeek API价格
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">当前加价</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pricing?.markup_percentage || 50}%</div>
            <p className="text-xs text-muted-foreground">
              输入: ¥{((pricing?.input_price || 0.001) * (1 + (pricing?.markup_percentage || 50) / 100)).toFixed(6)}/1K
              <br />
              输出: ¥{((pricing?.output_price || 0.002) * (1 + (pricing?.markup_percentage || 50) / 100)).toFixed(6)}/1K
            </p>
          </CardContent>
        </Card>
      </div>

      {/* 使用记录 */}
      <Card>
        <CardHeader>
          <CardTitle>最近使用记录</CardTitle>
          <CardDescription>最近20次AI功能调用的详细统计</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recentLogs.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">暂无使用记录</p>
            ) : (
              recentLogs.map((log, idx) => (
                <div key={idx} className="flex items-center justify-between border-b pb-2 last:border-0">
                  <div className="flex-1">
                    <p className="text-sm font-medium">
                      {functionNameMap[log.function_name] || log.function_name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(log.created_at).toLocaleString('zh-CN')}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium">{log.total_tokens.toLocaleString()} tokens</p>
                    <p className="text-xs text-muted-foreground">
                      输入: {log.prompt_tokens} / 输出: {log.completion_tokens}
                    </p>
                    <p className="text-xs font-medium text-primary">¥{Number(log.total_cost).toFixed(6)}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};