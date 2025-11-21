-- 修改新用户注册触发器，自动授予30天VIP和10万token
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_expiry_date timestamptz;
BEGIN
  -- 计算30天后的到期日期
  v_expiry_date := now() + interval '30 days';
  
  -- 创建用户profile并直接设置VIP权限（仅在首次注册时执行一次）
  INSERT INTO public.profiles (
    id, 
    phone, 
    display_name, 
    avatar_url,
    is_vip,
    vip_expiry,
    membership_tier,
    words_quota,
    membership_start_date
  )
  VALUES (
    NEW.id,
    NEW.phone,
    COALESCE(NEW.raw_user_meta_data->>'display_name', '用户' || substring(NEW.phone from (length(NEW.phone) - 3))),
    COALESCE(NEW.raw_user_meta_data->>'avatar_url', 'https://api.dicebear.com/7.x/avataaars/svg?seed=' || NEW.id),
    true,                    -- 自动开通VIP
    v_expiry_date,          -- 30天后到期
    'trial',                -- 试用会员等级
    100000,                 -- 10万token配额
    now()                   -- 会员开始时间
  );
  
  RETURN NEW;
END;
$$;

COMMENT ON FUNCTION public.handle_new_user IS '新用户注册触发器：自动创建profile并授予30天试用VIP（10万token），每个账号仅此一次';