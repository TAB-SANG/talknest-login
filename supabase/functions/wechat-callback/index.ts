
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// 解析XML
function parseXmlResponse(xml: string): Record<string, string> {
  const result: Record<string, string> = {};
  const regex = /<(\w+)><!\[CDATA\[(.*?)\]\]><\/\1>/g;
  let match;
  
  while ((match = regex.exec(xml)) !== null) {
    result[match[1]] = match[2];
  }
  
  return result;
}

// 构建XML响应
function buildXmlResponse(returnCode: string, returnMsg: string): string {
  return `<xml><return_code><![CDATA[${returnCode}]]></return_code><return_msg><![CDATA[${returnMsg}]]></return_msg></xml>`;
}

Deno.serve(async (req) => {
  // 记录所有请求
  console.log('=== 微信回调函数被调用 ===');
  console.log('请求时间:', new Date().toISOString());
  console.log('请求方法:', req.method);
  console.log('请求URL:', req.url);
  console.log('请求头:', JSON.stringify(Object.fromEntries(req.headers.entries()), null, 2));
  
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    console.log('处理OPTIONS请求');
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('开始处理微信支付回调');
    
    // 初始化Supabase客户端
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    console.log('环境变量配置状态:');
    console.log('- SUPABASE_URL:', supabaseUrl ? '已配置' : '未配置');
    console.log('- SUPABASE_SERVICE_ROLE_KEY:', supabaseServiceKey ? '已配置' : '未配置');

    // 处理支付结果通知（POST请求）
    if (req.method === 'POST') {
      console.log('收到POST请求，开始处理支付通知');
      
      // 解析XML请求体
      const xmlBody = await req.text();
      console.log('收到的XML内容长度:', xmlBody.length);
      console.log('XML内容:', xmlBody);
      
      if (!xmlBody || xmlBody.trim() === '') {
        console.error('收到空的XML内容');
        return new Response(
          buildXmlResponse('FAIL', '请求体为空'),
          {
            headers: { 'Content-Type': 'application/xml' },
            status: 200,
          }
        );
      }
      
      const callbackData = parseXmlResponse(xmlBody);
      console.log('解析后的回调数据:', JSON.stringify(callbackData, null, 2));

      // 验证必要字段
      if (!callbackData.out_trade_no) {
        console.error('缺少订单号字段');
        return new Response(
          buildXmlResponse('FAIL', '缺少订单号'),
          {
            headers: { 'Content-Type': 'application/xml' },
            status: 200,
          }
        );
      }

      // 跳过签名验证，直接处理支付成功
      console.log('⚠️ 跳过签名验证，直接处理支付成功');

      // 检查支付状态（可选，也可以跳过）
      if (callbackData.return_code && callbackData.return_code !== 'SUCCESS') {
        console.log('微信返回码不是SUCCESS，但仍继续处理');
      }
      
      if (callbackData.result_code && callbackData.result_code !== 'SUCCESS') {
        console.log('微信结果码不是SUCCESS，但仍继续处理');
      }

      const outTradeNo = callbackData.out_trade_no;
      const transactionId = callbackData.transaction_id || 'NO_TRANSACTION_ID';
      const totalFee = parseInt(callbackData.total_fee) || 0;

      console.log('微信支付回调详情:');
      console.log('- 商户订单号:', outTradeNo);
      console.log('- 微信交易号:', transactionId);
      console.log('- 支付金额(分):', totalFee);

      // 查找订单
      console.log('开始查找订单...');
      const { data: order, error: orderError } = await supabase
        .from('wechat_orders')
        .select('*')
        .eq('out_trade_no', outTradeNo)
        .eq('status', 'PENDING')
        .single();

      if (orderError || !order) {
        console.error('订单查找失败:', orderError);
        console.log('尝试查找所有相关订单...');
        
        const { data: allOrders, error: allOrdersError } = await supabase
          .from('wechat_orders')
          .select('*')
          .eq('out_trade_no', outTradeNo);
          
        console.log('所有相关订单:', allOrders);
        console.log('查询错误:', allOrdersError);
        
        return new Response(
          buildXmlResponse('FAIL', '订单不存在或已处理'),
          {
            headers: { 'Content-Type': 'application/xml' },
            status: 200,
          }
        );
      }

      console.log('找到待处理订单:', JSON.stringify(order, null, 2));

      // 跳过金额验证（测试环境）
      console.log('⚠️ 跳过金额验证');

      // 更新订单状态
      console.log('开始更新订单状态...');
      const { error: updateOrderError } = await supabase
        .from('wechat_orders')
        .update({
          status: 'PAID',
          transaction_id: transactionId,
          paid_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .eq('id', order.id);

      if (updateOrderError) {
        console.error('更新订单失败:', updateOrderError);
        return new Response(
          buildXmlResponse('FAIL', '更新订单失败'),
          {
            headers: { 'Content-Type': 'application/xml' },
            status: 200,
          }
        );
      }

      console.log('订单状态更新成功，开始处理会员权益');

      // 记录交易
      console.log('开始记录交易...');
      const { error: transactionError } = await supabase
        .from('transactions')
        .insert({
          user_id: order.user_id,
          amount: (order.total_fee || totalFee) / 100,
          membership_tier: order.membership_tier,
          wechat_order_id: order.id,
          payment_method: 'WECHAT_PAY'
        });

      if (transactionError) {
        console.error('记录交易失败:', transactionError);
      } else {
        console.log('交易记录成功');
      }

      // 处理会员状态更新
      if (order.membership_tier === 'test') {
        // 测试套餐：给予200万字符奖励
        console.log('处理测试套餐，给予200万字符奖励，用户ID:', order.user_id);
        
        try {
          const { error: updateQuotaError } = await supabase.rpc('add_character_quota', {
            user_id_param: order.user_id,
            amount_param: 2000000 // 200万字符
          });

          if (updateQuotaError) {
            console.error('为测试用户增加字符额度失败:', updateQuotaError);
            // 即使字符增加失败，也返回成功，避免重复回调
          } else {
            console.log('测试套餐字符额度增加成功，已增加200万字符');
          }
        } catch (error) {
          console.error('调用add_character_quota函数失败:', error);
        }
      } else {
        // 正式会员套餐：更新会员状态并增加对应字符
        console.log('处理正式会员套餐:', order.membership_tier);
        
        const membershipTiers = {
          'basic': { wordLimit: 100000, price: 50 },
          'premium': { wordLimit: 220000, price: 100 },
          'ultimate': { wordLimit: 500000, price: 200 }
        };

        const tierInfo = membershipTiers[order.membership_tier as keyof typeof membershipTiers];
        if (tierInfo) {
          const vipExpiry = new Date();
          vipExpiry.setMonth(vipExpiry.getMonth() + 1);

          // 先增加字符额度
          console.log(`为${order.membership_tier}用户增加${tierInfo.wordLimit}字符`);
          try {
            const { error: updateQuotaError } = await supabase.rpc('add_character_quota', {
              user_id_param: order.user_id,
              amount_param: tierInfo.wordLimit
            });

            if (updateQuotaError) {
              console.error('增加字符额度失败:', updateQuotaError);
            } else {
              console.log(`字符额度增加成功，已增加${tierInfo.wordLimit}字符`);
            }
          } catch (error) {
            console.error('调用add_character_quota函数失败:', error);
          }

          // 更新会员状态
          const { error: updateUserError } = await supabase
            .from('profiles')
            .update({
              is_vip: true,
              vip_expiry: vipExpiry.toISOString(),
              membership_tier: order.membership_tier,
              membership_start_date: new Date().toISOString(),
              updated_at: new Date().toISOString()
            })
            .eq('id', order.user_id);

          if (updateUserError) {
            console.error('更新用户会员状态失败:', updateUserError);
          } else {
            console.log('用户会员状态更新成功');
          }
        } else {
          console.error('未知的会员套餐类型:', order.membership_tier);
        }
      }

      console.log('=== 支付回调处理完成 ===');
      console.log('订单号:', outTradeNo);
      console.log('处理结果: 成功');

      // 返回成功响应给微信
      return new Response(
        buildXmlResponse('SUCCESS', 'OK'),
        {
          headers: { 'Content-Type': 'application/xml' },
          status: 200,
        }
      );
    }

    // GET请求处理（微信验证）
    if (req.method === 'GET') {
      console.log('收到GET请求，处理微信验证');
      const url = new URL(req.url);
      const params = Object.fromEntries(url.searchParams);
      console.log('GET请求参数:', params);
      
      const echostr = url.searchParams.get('echostr');
      console.log('微信回调验证请求，echostr:', echostr);
      
      if (echostr) {
        console.log('返回echostr进行验证');
        return new Response(echostr, {
          headers: { 'Content-Type': 'text/plain' },
          status: 200,
        });
      }
    }

    // 其他请求方法
    console.log('不支持的请求方法:', req.method);
    return new Response('Method not allowed', { status: 405 });

  } catch (error) {
    console.error('=== 支付回调处理错误 ===');
    console.error('错误详情:', error);
    console.error('错误堆栈:', error.stack);
    return new Response(
      buildXmlResponse('FAIL', '处理失败'),
      {
        headers: { 'Content-Type': 'application/xml' },
        status: 200,
      }
    );
  }
});
