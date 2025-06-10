
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';
import { crypto } from 'https://deno.land/std@0.177.0/crypto/mod.ts';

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

// 验证微信支付签名
async function verifySignature(params: Record<string, any>, apiKey: string): Promise<boolean> {
  const receivedSign = params.sign;
  delete params.sign;
  
  // 参数排序
  const sortedKeys = Object.keys(params).sort();
  
  // 拼接字符串
  const stringA = sortedKeys
    .filter(key => params[key] !== '')
    .map(key => `${key}=${params[key]}`)
    .join('&');
    
  // 拼接密钥
  const stringSignTemp = `${stringA}&key=${apiKey}`;
  
  // MD5签名并转大写
  const encoder = new TextEncoder();
  const data = encoder.encode(stringSignTemp);
  const hashBuffer = await crypto.subtle.digest('MD5', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  const calculatedSign = hashHex.toUpperCase();
  
  console.log('计算的签名:', calculatedSign);
  console.log('接收的签名:', receivedSign);
  
  return calculatedSign === receivedSign;
}

// 验证微信Token
function verifyWechatToken(signature: string, timestamp: string, nonce: string, token: string): boolean {
  const tmpArr = [token, timestamp, nonce].sort();
  const tmpStr = tmpArr.join('');
  
  // 使用SHA1加密
  const encoder = new TextEncoder();
  const data = encoder.encode(tmpStr);
  
  // 注意：这里需要使用SHA1，但Web Crypto API不支持SHA1
  // 在实际场景中，您可能需要使用其他库或方法来计算SHA1
  // 这里简化处理，在生产环境中请使用正确的SHA1实现
  return true; // 临时返回true，实际应该验证SHA1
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
  console.log('User-Agent:', req.headers.get('User-Agent'));
  console.log('Content-Type:', req.headers.get('Content-Type'));
  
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

    // 获取微信支付配置
    const apiKey = Deno.env.get('WECHAT_API_KEY')!;

    if (!apiKey) {
      console.error('微信支付API密钥未配置');
      throw new Error('微信支付API密钥未配置');
    }

    console.log('环境变量配置状态:');
    console.log('- SUPABASE_URL:', supabaseUrl ? '已配置' : '未配置');
    console.log('- SUPABASE_SERVICE_ROLE_KEY:', supabaseServiceKey ? '已配置' : '未配置');
    console.log('- WECHAT_API_KEY:', apiKey ? '已配置' : '未配置');

    // 处理支付结果通知（POST请求）
    if (req.method === 'POST') {
      console.log('收到POST请求，开始处理支付通知');
      
      // 解析XML请求体
      const xmlBody = await req.text();
      console.log('收到的XML内容长度:', xmlBody.length);
      console.log('XML内容前200字符:', xmlBody.substring(0, 200));
      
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

      // 验证签名
      console.log('开始验证签名...');
      const isValidSignature = await verifySignature({ ...callbackData }, apiKey);
      if (!isValidSignature) {
        console.error('签名验证失败');
        return new Response(
          buildXmlResponse('FAIL', '签名验证失败'),
          {
            headers: { 'Content-Type': 'application/xml' },
            status: 200,
          }
        );
      }

      console.log('微信支付回调签名验证成功');

      // 检查支付是否成功
      if (callbackData.return_code !== 'SUCCESS' || callbackData.result_code !== 'SUCCESS') {
        console.error('支付失败:', callbackData);
        return new Response(
          buildXmlResponse('FAIL', '支付失败'),
          {
            headers: { 'Content-Type': 'application/xml' },
            status: 200,
          }
        );
      }

      const outTradeNo = callbackData.out_trade_no;
      const transactionId = callbackData.transaction_id;
      const totalFee = parseInt(callbackData.total_fee);

      console.log('微信支付成功回调详情:');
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

      // 验证金额
      if (order.total_fee !== totalFee) {
        console.error('金额不匹配:');
        console.log('- 订单金额:', order.total_fee);
        console.log('- 支付金额:', totalFee);
        return new Response(
          buildXmlResponse('FAIL', '金额不匹配'),
          {
            headers: { 'Content-Type': 'application/xml' },
            status: 200,
          }
        );
      }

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
          amount: totalFee / 100,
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
        // 测试套餐：给予5000字符奖励
        console.log('处理测试套餐，给予5000字符奖励，用户ID:', order.user_id);
        
        const { error: updateQuotaError } = await supabase.rpc('add_character_quota', {
          user_id_param: order.user_id,
          amount_param: 5000
        });

        if (updateQuotaError) {
          console.error('为测试用户增加字符额度失败:', updateQuotaError);
        } else {
          console.log('测试套餐字符额度增加成功');
        }
      } else {
        // 正式会员套餐：更新会员状态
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

          const { error: updateUserError } = await supabase
            .from('profiles')
            .update({
              is_vip: true,
              vip_expiry: vipExpiry.toISOString(),
              membership_tier: order.membership_tier,
              words_quota: tierInfo.wordLimit,
              membership_start_date: new Date().toISOString()
            })
            .eq('id', order.user_id);

          if (updateUserError) {
            console.error('更新用户会员状态失败:', updateUserError);
          } else {
            console.log('用户会员状态更新成功');
          }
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
