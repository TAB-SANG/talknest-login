import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { useCallback } from 'react';

/**
 * AI访问权限检查Hook
 * 注意：这里只做前端预检，真正的权限验证在后端Edge Functions中进行
 */
export const useAiAccessCheck = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  /**
   * 基础访问检查（会员状态+token余额）
   */
  const checkAccess = useCallback((): boolean => {
    if (!user) {
      toast.error('请先登录');
      return false;
    }

    // 检查会员状态
    if (!user.isVip) {
      toast.error('您的会员已到期，请续费后继续使用AI功能', {
        action: {
          label: '立即续费',
          onClick: () => navigate('/v2/profile'),
        },
        duration: 5000,
      });
      return false;
    }

    // 检查会员是否过期
    if (user.vipExpiry && new Date(user.vipExpiry) < new Date()) {
      toast.error('您的会员已到期，请续费后继续使用AI功能', {
        action: {
          label: '立即续费',
          onClick: () => navigate('/v2/profile'),
        },
        duration: 5000,
      });
      return false;
    }

    // 检查token余额
    const wordsQuota = user.wordsQuota || 0;
    if (wordsQuota <= 0) {
      toast.error('您的字额度已用完，请联系管理员充值', {
        description: '当前剩余：0字',
        action: {
          label: '查看详情',
          onClick: () => navigate('/v2/profile'),
        },
        duration: 5000,
      });
      return false;
    }

    // 警告：token余额不足10000
    if (wordsQuota < 10000) {
      toast.warning(`您的字额度即将用完，剩余${wordsQuota.toLocaleString()}字`, {
        description: '请及时充值以继续使用AI功能',
        duration: 4000,
      });
    }

    return true;
  }, [user, navigate]);

  /**
   * 带预估token检查的访问验证
   */
  const checkAccessWithEstimate = useCallback((estimatedTokens: number): boolean => {
    if (!checkAccess()) {
      return false;
    }

    const wordsQuota = user?.wordsQuota || 0;
    if (estimatedTokens > wordsQuota) {
      toast.error('字额度不足，无法完成本次生成', {
        description: `需要约${estimatedTokens.toLocaleString()}字，剩余${wordsQuota.toLocaleString()}字`,
        action: {
          label: '充值额度',
          onClick: () => navigate('/v2/profile'),
        },
        duration: 5000,
      });
      return false;
    }

    return true;
  }, [checkAccess, user, navigate]);

  return {
    checkAccess,
    checkAccessWithEstimate,
    canUseAi: user?.isVip && (user?.wordsQuota || 0) > 0,
    remainingQuota: user?.wordsQuota || 0,
  };
};