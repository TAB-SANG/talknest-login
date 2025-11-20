-- 创建管理员函数：授予VIP会员资格
CREATE OR REPLACE FUNCTION public.grant_vip_membership(
  p_user_id uuid,
  p_membership_tier text DEFAULT 'ultimate',
  p_duration_days integer DEFAULT 30,
  p_words_quota integer DEFAULT 5000000
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_expiry_date timestamptz;
BEGIN
  -- 计算到期日期
  v_expiry_date := now() + (p_duration_days || ' days')::interval;
  
  -- 更新用户profile
  UPDATE public.profiles
  SET 
    is_vip = true,
    vip_expiry = v_expiry_date,
    membership_tier = p_membership_tier,
    words_quota = p_words_quota,
    membership_start_date = now(),
    updated_at = now()
  WHERE id = p_user_id;
  
  -- 验证更新成功
  IF NOT FOUND THEN
    RAISE EXCEPTION '用户不存在: %', p_user_id;
  END IF;
END;
$$;

-- 授予认证用户执行权限（仅管理员应该调用）
GRANT EXECUTE ON FUNCTION public.grant_vip_membership TO authenticated;

COMMENT ON FUNCTION public.grant_vip_membership IS '管理员函数：为用户授予VIP会员资格（用于测试或手动授权）';

-- 示例：为当前用户授予30天VIP（500万字额度）
-- SELECT public.grant_vip_membership(auth.uid(), 'ultimate', 30, 5000000);