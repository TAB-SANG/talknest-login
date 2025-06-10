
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
  SET words_quota = COALESCE(words_quota, 0) + amount_param,
      updated_at = NOW()
  WHERE id = user_id_param;
  
  -- 如果character_usage表中没有该用户记录则创建，有则不做任何操作
  INSERT INTO public.character_usage (user_id, total_characters, created_at, updated_at)
  VALUES (
    user_id_param, 
    0, 
    NOW(), 
    NOW()
  )
  ON CONFLICT (user_id) DO NOTHING;
END;
$$;
