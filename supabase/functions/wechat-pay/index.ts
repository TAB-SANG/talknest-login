
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';
import { crypto } from 'https://deno.land/std@0.177.0/crypto/mod.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface PaymentRequest {
  membershipTier: string;
  amount: number;
  userId: string;
  agentCode?: string;
  referralCode?: string;
}

// 生成随机字符串
function generateNonceStr(length = 32): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

// 生成商户订单号
function generateOutTradeNo(): string {
  const timestamp = Date.now().toString();
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `PAY${timestamp}${random}`;
}

// 生成微信支付签名
async function generateSignature(params: Record<string, any>, apiKey: string): Promise<string> {
  // 1. 参数排序
  const sortedKeys = Object.keys(params).sort();
  
  // 2. 拼接字符串
  const stringA = sortedKeys
    .filter(key => params[key] !== '' && key !== 'sign')
    .map(key => `${key}=${params[key]}`)
    .join('&');
    
  // 3. 拼接密钥
  const stringSignTemp = `${stringA}&key=${apiKey}`;
  
  console.log('签名字符串:', stringSignTemp);
  
  // 4. MD5签名并转大写
  const encoder = new TextEncoder();
  const data = encoder.encode(stringSignTemp);
  const hashBuffer = await crypto.subtle.digest('MD5', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  
  return hashHex.toUpperCase();
}

// 构建XML请求体
function buildXmlRequest(params: Record<string, any>): string {
  let xml = '<xml>';
  for (const [key, value] of Object.entries(params)) {
    xml += `<${key}><![CDATA[${value}]]></${key}>`;
  }
  xml += '</xml>';
  return xml;
}

// 解析XML响应
function parseXmlResponse(xml: string): Record<string, string> {
  const result: Record<string, string> = {};
  const regex = /<(\w+)><!\[CDATA\[(.*?)\]\]><\/\1>/g;
  let match;
  
  while ((match = regex.exec(xml)) !== null) {
    result[match[1]] = match[2];
  }
  
  return result;
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // 初始化Supabase客户端
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // 获取微信支付配置
    const merchantId = Deno.env.get('WECHAT_MERCHANT_ID')!;
    const apiKey = Deno.env.get('WECHAT_API_KEY') || 'zb010203040506070809101112131415';
    
    // 修复回调URL，指向正确的edge function
    const notifyUrl = `${supabaseUrl}/functions/v1/wechat-callback`;

    console.log('微信支付配置:', { merchantId: merchantId ? '已配置' : '未配置', notifyUrl });
    console.log('使用API密钥:', apiKey);

    if (!merchantId) {
      throw new Error('微信支付配置不完整：缺少商户ID');
    }

    const { membershipTier, amount, userId, agentCode, referralCode }: PaymentRequest = await req.json();

    console.log('支付请求:', { membershipTier, amount, userId, agentCode, referralCode });

    // 生成订单参数
    const outTradeNo = generateOutTradeNo();
    const nonceStr = generateNonceStr();
    const totalFee = Math.round(amount * 100); // 转换为分

    // 获取套餐名称
    const tierNames = {
      'test': '测试套餐',
      'basic': '基础会员',
      'premium': '高级会员',
      'ultimate': '旗舰会员'
    };
    const tierName = tierNames[membershipTier as keyof typeof tierNames] || membershipTier;

    // 微信统一下单参数
    const params = {
      appid: 'wxcda7075b3d8337d8',
      mch_id: merchantId,
      nonce_str: nonceStr,
      body: `会员充值-${tierName}`,
      out_trade_no: outTradeNo,
      total_fee: totalFee.toString(),
      spbill_create_ip: '127.0.0.1',
      notify_url: notifyUrl, // 使用修复后的回调URL
      trade_type: 'NATIVE',
    };

    // 生成签名
    const sign = await generateSignature(params, apiKey);
    const signedParams = { ...params, sign };

    console.log('请求参数:', signedParams);

    // 构建XML请求
    const xmlRequest = buildXmlRequest(signedParams);
    
    console.log('XML请求:', xmlRequest);

    // 调用微信统一下单接口
    const wechatResponse = await fetch('https://api.mch.weixin.qq.com/pay/unifiedorder', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/xml',
      },
      body: xmlRequest,
    });

    const xmlResponse = await wechatResponse.text();
    console.log('微信响应:', xmlResponse);

    const responseData = parseXmlResponse(xmlResponse);
    console.log('解析后的响应:', responseData);

    if (responseData.return_code !== 'SUCCESS') {
      throw new Error(`微信支付调用失败: ${responseData.return_msg}`);
    }

    if (responseData.result_code !== 'SUCCESS') {
      throw new Error(`微信支付业务失败: ${responseData.err_code} - ${responseData.err_code_des}`);
    }

    // 计算订单过期时间（30分钟）
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString();

    // 保存订单到数据库，包含代理码和推荐码信息
    const { data: orderData, error: orderError } = await supabase
      .from('wechat_orders')
      .insert({
        user_id: userId,
        out_trade_no: outTradeNo,
        total_fee: totalFee,
        body: params.body,
        membership_tier: membershipTier,
        prepay_id: responseData.prepay_id,
        code_url: responseData.code_url,
        expires_at: expiresAt,
        status: 'PENDING'
      })
      .select()
      .single();

    if (orderError) {
      console.error('保存订单失败:', orderError);
      throw new Error('订单创建失败');
    }

    console.log('订单创建成功，回调URL:', notifyUrl);

    // 返回支付信息
    return new Response(
      JSON.stringify({
        success: true,
        data: {
          orderId: orderData.id,
          outTradeNo: outTradeNo,
          codeUrl: responseData.code_url,
          amount: amount,
          membershipTier: membershipTier,
          expiresAt: expiresAt
        }
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error) {
    console.error('微信支付错误:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message || '支付请求失败'
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    );
  }
});
