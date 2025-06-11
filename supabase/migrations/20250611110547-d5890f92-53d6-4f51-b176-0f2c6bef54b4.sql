
-- 创建token使用统计表来替代character_usage表
CREATE TABLE public.token_usage (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  total_tokens INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  CONSTRAINT token_usage_user_id_unique UNIQUE (user_id)
);

-- 启用RLS
ALTER TABLE public.token_usage ENABLE ROW LEVEL SECURITY;

-- 创建RLS策略
CREATE POLICY "Users can view their own token usage" 
  ON public.token_usage 
  FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own token usage" 
  ON public.token_usage 
  FOR UPDATE 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own token usage" 
  ON public.token_usage 
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

-- 创建RPC函数来增加用户token配额
CREATE OR REPLACE FUNCTION public.add_token_quota(
  user_id_param UUID,
  amount_param INTEGER
) RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- 更新profiles表中用户的token配额
  UPDATE public.profiles
  SET words_quota = COALESCE(words_quota, 0) + amount_param,
      updated_at = NOW()
  WHERE id = user_id_param;
  
  -- 如果token_usage表中没有该用户记录则创建，有则不做任何操作
  INSERT INTO public.token_usage (user_id, total_tokens, created_at, updated_at)
  VALUES (
    user_id_param, 
    0, 
    NOW(), 
    NOW()
  )
  ON CONFLICT (user_id) DO NOTHING;
END;
$$;

-- 将现有character_usage数据迁移到token_usage表
INSERT INTO public.token_usage (user_id, total_tokens, created_at, updated_at)
SELECT user_id, total_characters, created_at, updated_at
FROM public.character_usage
ON CONFLICT (user_id) DO NOTHING;
