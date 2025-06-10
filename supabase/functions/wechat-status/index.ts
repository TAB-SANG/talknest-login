
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // 从URL参数获取订单ID
    const url = new URL(req.url);
    const orderId = url.searchParams.get('orderId');

    console.log('收到支付状态查询请求，订单ID:', orderId);

    if (!orderId) {
      console.error('订单ID为空');
      throw new Error('订单ID不能为空');
    }

    console.log('查询支付状态:', orderId);

    // 初始化Supabase客户端
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // 查询订单状态
    const { data: order, error } = await supabase
      .from('wechat_orders')
      .select('*')
      .eq('id', orderId)
      .single();

    if (error || !order) {
      console.error('订单不存在:', error);
      throw new Error('订单不存在');
    }

    console.log('订单状态:', order.status);

    // 检查订单是否过期
    const now = new Date();
    const expiresAt = new Date(order.expires_at);
    const isExpired = now > expiresAt;

    if (isExpired && order.status === 'PENDING') {
      // 更新过期订单状态
      await supabase
        .from('wechat_orders')
        .update({ status: 'EXPIRED', updated_at: new Date().toISOString() })
        .eq('id', orderId);
      
      order.status = 'EXPIRED';
    }

    console.log('返回订单状态:', {
      orderId: order.id,
      status: order.status,
      membershipTier: order.membership_tier,
      amount: order.total_fee / 100,
      isExpired: isExpired
    });

    return new Response(
      JSON.stringify({
        success: true,
        data: {
          orderId: order.id,
          status: order.status,
          membershipTier: order.membership_tier,
          amount: order.total_fee / 100, // 转换为元
          isExpired: isExpired,
          paidAt: order.paid_at,
          expiresAt: order.expires_at
        }
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error) {
    console.error('查询支付状态错误:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message || '查询失败'
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    );
  }
});
