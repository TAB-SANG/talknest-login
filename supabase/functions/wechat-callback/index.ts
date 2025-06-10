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

// MD5 hash function - 完整实现
function md5(str: string): string {
  function toHexStr(n: number): string {
    return n.toString(16).padStart(8, '0');
  }

  function addUnsigned(x: number, y: number): number {
    return ((x & 0x7FFFFFFF) + (y & 0x7FFFFFFF)) ^ (x & 0x80000000) ^ (y & 0x80000000);
  }

  function rotateLeft(value: number, amount: number): number {
    return (value << amount) | (value >>> (32 - amount));
  }

  function f(x: number, y: number, z: number): number {
    return (x & y) | ((~x) & z);
  }

  function g(x: number, y: number, z: number): number {
    return (x & z) | (y & (~z));
  }

  function h(x: number, y: number, z: number): number {
    return x ^ y ^ z;
  }

  function i(x: number, y: number, z: number): number {
    return y ^ (x | (~z));
  }

  function ff(a: number, b: number, c: number, d: number, x: number, s: number, ac: number): number {
    a = addUnsigned(a, addUnsigned(addUnsigned(f(b, c, d), x), ac));
    return addUnsigned(rotateLeft(a, s), b);
  }

  function gg(a: number, b: number, c: number, d: number, x: number, s: number, ac: number): number {
    a = addUnsigned(a, addUnsigned(addUnsigned(g(b, c, d), x), ac));
    return addUnsigned(rotateLeft(a, s), b);
  }

  function hh(a: number, b: number, c: number, d: number, x: number, s: number, ac: number): number {
    a = addUnsigned(a, addUnsigned(addUnsigned(h(b, c, d), x), ac));
    return addUnsigned(rotateLeft(a, s), b);
  }

  function ii(a: number, b: number, c: number, d: number, x: number, s: number, ac: number): number {
    a = addUnsigned(a, addUnsigned(addUnsigned(i(b, c, d), x), ac));
    return addUnsigned(rotateLeft(a, s), b);
  }

  function convertToWordArray(str: string): number[] {
    let lWordCount: number;
    const lMessageLength = str.length;
    const lNumberOfWords_temp1 = lMessageLength + 8;
    const lNumberOfWords_temp2 = (lNumberOfWords_temp1 - (lNumberOfWords_temp1 % 64)) / 64;
    const lNumberOfWords = (lNumberOfWords_temp2 + 1) * 16;
    const lWordArray: number[] = Array(lNumberOfWords - 1);
    let lBytePosition = 0;
    let lByteCount = 0;
    
    while (lByteCount < lMessageLength) {
      lWordCount = (lByteCount - (lByteCount % 4)) / 4;
      lBytePosition = (lByteCount % 4) * 8;
      lWordArray[lWordCount] = (lWordArray[lWordCount] | (str.charCodeAt(lByteCount) << lBytePosition));
      lByteCount++;
    }
    
    lWordCount = (lByteCount - (lByteCount % 4)) / 4;
    lBytePosition = (lByteCount % 4) * 8;
    lWordArray[lWordCount] = lWordArray[lWordCount] | (0x80 << lBytePosition);
    lWordArray[lNumberOfWords - 2] = lMessageLength << 3;
    lWordArray[lNumberOfWords - 1] = lMessageLength >>> 29;
    
    return lWordArray;
  }

  function wordToHex(lValue: number): string {
    let wordToHexValue = "", wordToHexValue_temp = "", lByte, lCount;
    for (lCount = 0; lCount <= 3; lCount++) {
      lByte = (lValue >>> (lCount * 8)) & 255;
      wordToHexValue_temp = "0" + lByte.toString(16);
      wordToHexValue = wordToHexValue + wordToHexValue_temp.substr(wordToHexValue_temp.length - 2, 2);
    }
    return wordToHexValue;
  }

  const x = convertToWordArray(str);
  let a = 0x67452301;
  let b = 0xEFCDAB89;
  let c = 0x98BADCFE;
  let d = 0x10325476;

  for (let k = 0; k < x.length; k += 16) {
    const AA = a;
    const BB = b;
    const CC = c;
    const DD = d;
    
    a = ff(a, b, c, d, x[k + 0], 7, 0xD76AA478);
    d = ff(d, a, b, c, x[k + 1], 12, 0xE8C7B756);
    c = ff(c, d, a, b, x[k + 2], 17, 0x242070DB);
    b = ff(b, c, d, a, x[k + 3], 22, 0xC1BDCEEE);
    a = ff(a, b, c, d, x[k + 4], 7, 0xF57C0FAF);
    d = ff(d, a, b, c, x[k + 5], 12, 0x4787C62A);
    c = ff(c, d, a, b, x[k + 6], 17, 0xA8304613);
    b = ff(b, c, d, a, x[k + 7], 22, 0xFD469501);
    a = ff(a, b, c, d, x[k + 8], 7, 0x698098D8);
    d = ff(d, a, b, c, x[k + 9], 12, 0x8B44F7AF);
    c = ff(c, d, a, b, x[k + 10], 17, 0xFFFF5BB1);
    b = ff(b, c, d, a, x[k + 11], 22, 0x895CD7BE);
    a = ff(a, b, c, d, x[k + 12], 7, 0x6B901122);
    d = ff(d, a, b, c, x[k + 13], 12, 0xFD987193);
    c = ff(c, d, a, b, x[k + 14], 17, 0xA679438E);
    b = ff(b, c, d, a, x[k + 15], 22, 0x49B40821);
    
    a = gg(a, b, c, d, x[k + 1], 5, 0xF61E2562);
    d = gg(d, a, b, c, x[k + 6], 9, 0xC040B340);
    c = gg(c, d, a, b, x[k + 11], 14, 0x265E5A51);
    b = gg(b, c, d, a, x[k + 0], 20, 0xE9B6C7AA);
    a = gg(a, b, c, d, x[k + 5], 5, 0xD62F105D);
    d = gg(d, a, b, c, x[k + 10], 9, 0x2441453);
    c = gg(c, d, a, b, x[k + 15], 14, 0xD8A1E681);
    b = gg(b, c, d, a, x[k + 4], 20, 0xE7D3FBC8);
    a = gg(a, b, c, d, x[k + 9], 5, 0x21E1CDE6);
    d = gg(d, a, b, c, x[k + 14], 9, 0xC33707D6);
    c = gg(c, d, a, b, x[k + 3], 14, 0xF4D50D87);
    b = gg(b, c, d, a, x[k + 8], 20, 0x455A14ED);
    a = gg(a, b, c, d, x[k + 13], 5, 0xA9E3E905);
    d = gg(d, a, b, c, x[k + 2], 9, 0xFCEFA3F8);
    c = gg(c, d, a, b, x[k + 7], 14, 0x676F02D9);
    b = gg(b, c, d, a, x[k + 12], 20, 0x8D2A4C8A);
    
    a = hh(a, b, c, d, x[k + 5], 4, 0xFFFA3942);
    d = hh(d, a, b, c, x[k + 8], 11, 0x8771F681);
    c = hh(c, d, a, b, x[k + 11], 16, 0x6D9D6122);
    b = hh(b, c, d, a, x[k + 14], 23, 0xFDE5380C);
    a = hh(a, b, c, d, x[k + 1], 4, 0xA4BEEA44);
    d = hh(d, a, b, c, x[k + 4], 11, 0x4BDECFA9);
    c = hh(c, d, a, b, x[k + 7], 16, 0xF6BB4B60);
    b = hh(b, c, d, a, x[k + 10], 23, 0xBEBFBC70);
    a = hh(a, b, c, d, x[k + 13], 4, 0x289B7EC6);
    d = hh(d, a, b, c, x[k + 0], 11, 0xEAA127FA);
    c = hh(c, d, a, b, x[k + 3], 16, 0xD4EF3085);
    b = hh(b, c, d, a, x[k + 6], 23, 0x4881D05);
    a = hh(a, b, c, d, x[k + 9], 4, 0xD9D4D039);
    d = hh(d, a, b, c, x[k + 12], 11, 0xE6DB99E5);
    c = hh(c, d, a, b, x[k + 15], 16, 0x1FA27CF8);
    b = hh(b, c, d, a, x[k + 2], 23, 0xC4AC5665);
    
    a = ii(a, b, c, d, x[k + 0], 6, 0xF4292244);
    d = ii(d, a, b, c, x[k + 7], 10, 0x432AFF97);
    c = ii(c, d, a, b, x[k + 14], 15, 0xAB9423A7);
    b = ii(b, c, d, a, x[k + 5], 21, 0xFC93A039);
    a = ii(a, b, c, d, x[k + 12], 6, 0x655B59C3);
    d = ii(d, a, b, c, x[k + 3], 10, 0x8F0CCC92);
    c = ii(c, d, a, b, x[k + 10], 15, 0xFFEFF47D);
    b = ii(b, c, d, a, x[k + 1], 21, 0x85845DD1);
    a = ii(a, b, c, d, x[k + 8], 6, 0x6FA87E4F);
    d = ii(d, a, b, c, x[k + 15], 10, 0xFE2CE6E0);
    c = ii(c, d, a, b, x[k + 6], 15, 0xA3014314);
    b = ii(b, c, d, a, x[k + 13], 21, 0x4E0811A1);
    a = ii(a, b, c, d, x[k + 4], 6, 0xF7537E82);
    d = ii(d, a, b, c, x[k + 11], 10, 0xBD3AF235);
    c = ii(c, d, a, b, x[k + 2], 15, 0x2AD7D2BB);
    b = ii(b, c, d, a, x[k + 9], 21, 0xEB86D391);
    
    a = addUnsigned(a, AA);
    b = addUnsigned(b, BB);
    c = addUnsigned(c, CC);
    d = addUnsigned(d, DD);
  }

  return (wordToHex(a) + wordToHex(b) + wordToHex(c) + wordToHex(d)).toLowerCase();
}

// 验证微信支付签名 - 严格按照微信标准
function verifySignature(params: Record<string, any>, apiKey: string): boolean {
  const receivedSign = params.sign;
  if (!receivedSign) {
    console.error('缺少签名字段');
    return false;
  }
  
  // 创建参数副本并删除sign字段
  const signParams = { ...params };
  delete signParams.sign;
  
  console.log('=== 微信签名验证开始 ===');
  console.log('原始参数:', JSON.stringify(signParams, null, 2));
  console.log('接收的签名:', receivedSign);
  console.log('API密钥前4位:', apiKey ? apiKey.substring(0, 4) + '***' : '未配置');
  
  // 严格按照微信文档：1. 过滤空值参数  2. 按参数名ASCII码排序
  const filteredParams: Record<string, string> = {};
  Object.keys(signParams).forEach(key => {
    const value = signParams[key];
    // 微信要求：参数值为空不参与签名
    if (value !== null && value !== undefined && value !== '') {
      filteredParams[key] = String(value);
    }
  });
  
  console.log('过滤后的参数:', JSON.stringify(filteredParams, null, 2));
  
  // 按参数名ASCII码排序
  const sortedKeys = Object.keys(filteredParams).sort();
  console.log('排序后的参数键:', sortedKeys);
  
  // 拼接字符串：key1=value1&key2=value2...
  const stringA = sortedKeys
    .map(key => `${key}=${filteredParams[key]}`)
    .join('&');
    
  console.log('步骤1 - 拼接字符串A:', stringA);
  
  // 拼接密钥：stringA + "&key=" + API密钥
  const stringSignTemp = `${stringA}&key=${apiKey}`;
  console.log('步骤2 - 拼接密钥后的字符串:', stringSignTemp.substring(0, 100) + '...');
  console.log('待签名字符串长度:', stringSignTemp.length);
  
  // MD5签名并转大写
  try {
    const calculatedSign = md5(stringSignTemp).toUpperCase();
    console.log('步骤3 - 计算的MD5签名:', calculatedSign);
    console.log('步骤4 - 微信传入的签名:', receivedSign);
    
    const isMatch = calculatedSign === receivedSign;
    console.log('签名验证结果:', isMatch ? '✅ 成功' : '❌ 失败');
    
    if (!isMatch) {
      console.error('=== 签名验证失败详细分析 ===');
      console.error('1. 参数对比:');
      console.error('   - 过滤后参数数量:', Object.keys(filteredParams).length);
      console.error('   - 排序后的键:', sortedKeys.join(', '));
      console.error('2. 字符串对比:');
      console.error('   - 拼接字符串长度:', stringA.length);
      console.error('   - 签名字符串长度:', stringSignTemp.length);
      console.error('   - API密钥长度:', apiKey.length);
      console.error('3. 签名对比:');
      console.error('   - 计算签名长度:', calculatedSign.length);
      console.error('   - 接收签名长度:', receivedSign.length);
      console.error('   - 签名格式正确:', calculatedSign.length === 32 && receivedSign.length === 32);
      
      // 逐字符对比前20个字符
      console.error('4. 字符逐位对比（前20位）:');
      for (let i = 0; i < Math.min(20, calculatedSign.length, receivedSign.length); i++) {
        const match = calculatedSign[i] === receivedSign[i];
        console.error(`   [${i.toString().padStart(2, '0')}] 计算='${calculatedSign[i]}' 接收='${receivedSign[i]}' ${match ? '✅' : '❌'}`);
      }
    }
    
    console.log('=== 微信签名验证结束 ===');
    return isMatch;
  } catch (error) {
    console.error('MD5计算失败:', error);
    return false;
  }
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

    console.log('=== 环境配置检查 ===');
    console.log('- SUPABASE_URL:', supabaseUrl ? '✅ 已配置' : '❌ 未配置');
    console.log('- SUPABASE_SERVICE_ROLE_KEY:', supabaseServiceKey ? '✅ 已配置' : '❌ 未配置');
    console.log('- WECHAT_API_KEY:', apiKey ? '✅ 已配置' : '❌ 未配置');
    console.log('- 微信API密钥:', apiKey ? `${apiKey.substring(0, 8)}***${apiKey.substring(apiKey.length - 4)}` : '未配置');
    console.log('- API密钥长度:', apiKey ? apiKey.length : 0);

    // 处理支付结果通知（POST请求）
    if (req.method === 'POST') {
      console.log('收到POST请求，开始处理支付通知');
      
      // 解析XML请求体
      const xmlBody = await req.text();
      console.log('收到的XML内容长度:', xmlBody.length);
      console.log('XML内容预览:', xmlBody.substring(0, 200) + '...');
      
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
      const isValidSignature = verifySignature(callbackData, apiKey);
      if (!isValidSignature) {
        console.error('签名验证失败 - 返回FAIL响应');
        return new Response(
          buildXmlResponse('FAIL', '签名验证失败'),
          {
            headers: { 'Content-Type': 'application/xml' },
            status: 200,
          }
        );
      }

      console.log('✅ 微信支付回调签名验证成功');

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

</edits_to_apply>
