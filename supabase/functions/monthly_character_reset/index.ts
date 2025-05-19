
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

// 这个边缘函数用于月底结算字符额度
// 可以设置为每月最后一天的凌晨运行

Deno.serve(async (req) => {
  try {
    // 获取数据库凭据
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: '缺少授权头' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }
    
    // 创建Supabase客户端
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { global: { headers: { Authorization: req.headers.get('Authorization')! } } }
    );
    
    // 获取所有用户的profiles
    const { data: profiles, error: profilesError } = await supabaseAdmin
      .from('profiles')
      .select('id, words_quota, membership_tier')
      .is('is_vip', true);
      
    if (profilesError) {
      throw profilesError;
    }
    
    // 获取会员等级对应的字符限制
    const membershipLimits = {
      'basic': 100000,    // 基础会员10万字
      'premium': 220000,  // 高级会员22万字
      'ultimate': 500000, // 旗舰会员50万字
    };
    
    // 对每个用户进行月底结算
    const updates = [];
    for (const profile of profiles) {
      const membershipLimit = membershipLimits[profile.membership_tier as keyof typeof membershipLimits] || 10000;
      
      // 计算下月结转限额
      // - 如果剩余小于5000，全部结转
      // - 如果剩余大于5000，只结转5000
      const currentQuota = profile.words_quota || 0;
      const carryOverQuota = currentQuota < 5000 ? currentQuota : 5000;
      
      // 新的字符额度 = 会员基础额度 + 结转额度
      const newQuota = membershipLimit + carryOverQuota;
      
      // 添加到更新列表
      updates.push({
        id: profile.id,
        words_quota: newQuota
      });
    }
    
    // 批量更新用户字符额度
    if (updates.length > 0) {
      const { error: updateError } = await supabaseAdmin
        .from('profiles')
        .upsert(updates);
        
      if (updateError) {
        throw updateError;
      }
    }
    
    return new Response(
      JSON.stringify({ 
        success: true, 
        message: `已处理${updates.length}个用户的月底字符额度结算` 
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
    
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
});
