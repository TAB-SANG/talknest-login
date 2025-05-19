
-- 创建RPC函数，用于增加用户的字符额度
CREATE OR REPLACE FUNCTION public.add_character_quota(
  user_id_param UUID,
  amount_param INTEGER
) RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- 更新profiles表中用户的字符额度
  UPDATE public.profiles
  SET words_quota = COALESCE(words_quota, 0) + amount_param
  WHERE id = user_id_param;
END;
$$;
