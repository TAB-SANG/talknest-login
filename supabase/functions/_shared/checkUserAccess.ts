import { SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2';

export interface AccessCheckResult {
  allowed: boolean;
  error?: string;
  errorCode?: string;
  remainingQuota?: number;
}

export async function checkUserAccess(
  supabase: SupabaseClient,
  userId: string,
  estimatedTokens: number = 0
): Promise<AccessCheckResult> {
  try {
    // 🔥 管理员豁免检查：管理员账号跳过所有限制
    const { data: userData } = await supabase.auth.admin.getUserById(userId);
    const userEmail = userData?.user?.email;
    
    if (userEmail === '252588412@qq.com') {
      console.log('✅ 管理员账号，豁免所有检查');
      return {
        allowed: true,
        remainingQuota: 999999999, // 返回一个大数字表示无限制
      };
    }

    // 获取用户配置信息
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('is_vip, vip_expiry, words_quota')
      .eq('id', userId)
      .single();

    if (profileError || !profile) {
      return {
        allowed: false,
        error: '无法获取用户信息',
        errorCode: 'PROFILE_NOT_FOUND',
      };
    }

    // 检查会员状态
    if (!profile.is_vip) {
      return {
        allowed: false,
        error: '您的会员已到期，请续费后继续使用AI功能',
        errorCode: 'MEMBERSHIP_EXPIRED',
      };
    }

    // 检查会员是否过期
    if (profile.vip_expiry && new Date(profile.vip_expiry) < new Date()) {
      // 自动停用过期会员
      await supabase
        .from('profiles')
        .update({ is_vip: false, membership_tier: null })
        .eq('id', userId);

      return {
        allowed: false,
        error: '您的会员已到期，请续费后继续使用AI功能',
        errorCode: 'MEMBERSHIP_EXPIRED',
      };
    }

    // 检查token余额
    const wordsQuota = profile.words_quota || 0;
    if (wordsQuota <= 0) {
      return {
        allowed: false,
        error: '您的字额度已用完，请联系管理员充值',
        errorCode: 'QUOTA_EXHAUSTED',
        remainingQuota: 0,
      };
    }

    // 检查预估token是否足够
    if (estimatedTokens > 0 && estimatedTokens > wordsQuota) {
      return {
        allowed: false,
        error: `字额度不足，需要约${estimatedTokens}字，剩余${wordsQuota}字`,
        errorCode: 'INSUFFICIENT_QUOTA',
        remainingQuota: wordsQuota,
      };
    }

    return {
      allowed: true,
      remainingQuota: wordsQuota,
    };
  } catch (error) {
    console.error('Error checking user access:', error);
    return {
      allowed: false,
      error: '系统错误，请稍后重试',
      errorCode: 'SYSTEM_ERROR',
    };
  }
}

export function calculateTokens(text: string): number {
  const chineseChars = (text.match(/[\u4e00-\u9fff]/g) || []).length;
  const otherChars = text.replace(/[\u4e00-\u9fff]/g, '').length;
  return Math.ceil(chineseChars * 1.5 + otherChars * 0.25);
}