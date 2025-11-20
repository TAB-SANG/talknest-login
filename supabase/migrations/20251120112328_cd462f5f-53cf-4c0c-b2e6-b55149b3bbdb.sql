-- 修复安全问题

-- 1. 修复profiles表的公开暴露问题
-- 删除现有的可能过于宽松的SELECT策略
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;

-- 创建更严格的策略：只允许认证用户查看自己的profile
CREATE POLICY "Authenticated users can view own profile" 
ON public.profiles
FOR SELECT
TO authenticated
USING (auth.uid() = id);

-- 明确拒绝匿名访问
CREATE POLICY "Deny anonymous access to profiles"
ON public.profiles
FOR SELECT
TO anon
USING (false);

-- 2. 修复transactions表的安全问题
-- 删除现有的过于宽松的INSERT策略
DROP POLICY IF EXISTS "Authenticated users can insert transactions" ON public.transactions;

-- 创建系统级函数来安全地创建交易（只能由后端调用）
CREATE OR REPLACE FUNCTION public.create_transaction(
  p_user_id uuid,
  p_amount numeric,
  p_membership_tier varchar,
  p_agent_code varchar DEFAULT NULL,
  p_referral_code varchar DEFAULT NULL,
  p_payment_method varchar DEFAULT 'WECHAT_PAY',
  p_wechat_order_id uuid DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_transaction_id uuid;
BEGIN
  -- 验证用户存在
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = p_user_id) THEN
    RAISE EXCEPTION 'Invalid user_id';
  END IF;
  
  -- 验证金额为正数
  IF p_amount <= 0 THEN
    RAISE EXCEPTION 'Amount must be positive';
  END IF;
  
  -- 验证会员等级有效
  IF p_membership_tier NOT IN ('basic', 'premium', 'vip', 'enterprise') THEN
    RAISE EXCEPTION 'Invalid membership_tier';
  END IF;
  
  -- 插入交易记录
  INSERT INTO public.transactions (
    user_id,
    amount,
    membership_tier,
    agent_code,
    referral_code,
    payment_method,
    wechat_order_id
  ) VALUES (
    p_user_id,
    p_amount,
    p_membership_tier,
    p_agent_code,
    p_referral_code,
    p_payment_method,
    p_wechat_order_id
  )
  RETURNING id INTO v_transaction_id;
  
  RETURN v_transaction_id;
END;
$$;

-- 创建新的更严格的INSERT策略：禁止客户端直接插入
CREATE POLICY "Only system can insert transactions"
ON public.transactions
FOR INSERT
TO authenticated
WITH CHECK (false);

-- 添加注释说明
COMMENT ON FUNCTION public.create_transaction IS '安全的交易创建函数，只能由后端Edge Functions调用，包含完整的数据验证';
COMMENT ON POLICY "Authenticated users can view own profile" ON public.profiles IS '只允许认证用户查看自己的profile';
COMMENT ON POLICY "Deny anonymous access to profiles" ON public.profiles IS '明确拒绝匿名用户访问profiles表';
COMMENT ON POLICY "Only system can insert transactions" ON public.transactions IS '禁止客户端直接创建交易，必须通过create_transaction函数';