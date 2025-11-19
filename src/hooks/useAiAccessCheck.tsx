import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

export const useAiAccessCheck = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const checkAccess = (): boolean => {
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
        duration: 5000,
      });
      return false;
    }

    // 警告：token余额不足10000
    if (wordsQuota < 10000) {
      toast.warning(`您的字额度即将用完，剩余${wordsQuota}字`, {
        description: '请及时联系管理员充值',
        duration: 4000,
      });
    }

    return true;
  };

  const checkAccessWithEstimate = (estimatedTokens: number): boolean => {
    if (!checkAccess()) {
      return false;
    }

    const wordsQuota = user?.wordsQuota || 0;
    if (estimatedTokens > wordsQuota) {
      toast.error('字额度不足，无法完成本次生成', {
        description: `需要约${estimatedTokens}字，剩余${wordsQuota}字`,
        duration: 5000,
      });
      return false;
    }

    return true;
  };

  return {
    checkAccess,
    checkAccessWithEstimate,
    canUseAi: user?.isVip && (user?.wordsQuota || 0) > 0,
    remainingQuota: user?.wordsQuota || 0,
  };
};