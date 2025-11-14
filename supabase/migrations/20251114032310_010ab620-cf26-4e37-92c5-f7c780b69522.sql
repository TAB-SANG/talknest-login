-- ============================================
-- Phase 1: 精准计价系统 - 数据库基础设施
-- ============================================

-- 1. 创建原子更新函数（解决并发安全问题）
CREATE OR REPLACE FUNCTION public.increment_user_tokens(
  p_user_id uuid,
  p_delta integer
) RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO token_usage (user_id, total_tokens, created_at, updated_at)
  VALUES (p_user_id, p_delta, now(), now())
  ON CONFLICT (user_id) 
  DO UPDATE SET 
    total_tokens = token_usage.total_tokens + p_delta,
    updated_at = now();
END;
$$;

-- 2. 创建API价格配置表（支持动态调价）
CREATE TABLE IF NOT EXISTS public.api_pricing (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider text NOT NULL,
  model text NOT NULL,
  input_price_per_1k numeric(10,6) NOT NULL,
  output_price_per_1k numeric(10,6) NOT NULL,
  markup_percentage numeric(5,2) NOT NULL DEFAULT 50.00,
  effective_from timestamp with time zone DEFAULT now(),
  is_active boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  UNIQUE(provider, model, effective_from)
);

-- 启用RLS
ALTER TABLE public.api_pricing ENABLE ROW LEVEL SECURITY;

-- 所有人可以读取价格配置
CREATE POLICY "Anyone can view active pricing"
ON public.api_pricing
FOR SELECT
USING (is_active = true);

-- 插入初始DeepSeek价格配置（50%加价）
INSERT INTO public.api_pricing (provider, model, input_price_per_1k, output_price_per_1k, markup_percentage, is_active)
VALUES ('deepseek', 'deepseek-chat', 0.001, 0.002, 50.00, true)
ON CONFLICT DO NOTHING;

-- 3. 创建动态价格查询函数
CREATE OR REPLACE FUNCTION public.get_active_pricing()
RETURNS TABLE (
  provider text,
  model text,
  input_price numeric,
  output_price numeric,
  markup_percentage numeric
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    p.provider, 
    p.model, 
    p.input_price_per_1k, 
    p.output_price_per_1k,
    p.markup_percentage
  FROM api_pricing p
  WHERE p.is_active = true
  ORDER BY p.effective_from DESC
  LIMIT 1;
END;
$$;

-- 4. 创建Token使用详细日志表（用于追溯和监控）
CREATE TABLE IF NOT EXISTS public.token_usage_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  function_name text NOT NULL,
  prompt_tokens integer NOT NULL,
  completion_tokens integer NOT NULL,
  total_tokens integer NOT NULL,
  input_cost numeric(10,6) NOT NULL,
  output_cost numeric(10,6) NOT NULL,
  total_cost numeric(10,6) NOT NULL,
  markup_percentage numeric(5,2) NOT NULL,
  created_at timestamp with time zone DEFAULT now()
);

-- 创建索引以提高查询性能
CREATE INDEX IF NOT EXISTS idx_token_usage_logs_user_id ON public.token_usage_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_token_usage_logs_created_at ON public.token_usage_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_token_usage_logs_user_created ON public.token_usage_logs(user_id, created_at DESC);

-- 启用RLS
ALTER TABLE public.token_usage_logs ENABLE ROW LEVEL SECURITY;

-- 用户只能查看自己的日志
CREATE POLICY "Users can view their own token logs"
ON public.token_usage_logs
FOR SELECT
USING (auth.uid() = user_id);

-- 系统可以插入日志
CREATE POLICY "System can insert token logs"
ON public.token_usage_logs
FOR INSERT
WITH CHECK (true);

-- 5. 创建价格变动历史表
CREATE TABLE IF NOT EXISTS public.pricing_change_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  old_input_price numeric(10,6),
  new_input_price numeric(10,6),
  old_output_price numeric(10,6),
  new_output_price numeric(10,6),
  old_markup_percentage numeric(5,2),
  new_markup_percentage numeric(5,2),
  change_reason text,
  changed_by uuid REFERENCES auth.users(id),
  created_at timestamp with time zone DEFAULT now()
);

-- 启用RLS
ALTER TABLE public.pricing_change_logs ENABLE ROW LEVEL SECURITY;

-- 所有认证用户可以查看价格变动历史
CREATE POLICY "Authenticated users can view pricing changes"
ON public.pricing_change_logs
FOR SELECT
USING (auth.uid() IS NOT NULL);

-- 创建触发器：自动记录价格变动
CREATE OR REPLACE FUNCTION public.log_pricing_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF (TG_OP = 'UPDATE' AND (
    OLD.input_price_per_1k != NEW.input_price_per_1k OR
    OLD.output_price_per_1k != NEW.output_price_per_1k OR
    OLD.markup_percentage != NEW.markup_percentage
  )) THEN
    INSERT INTO pricing_change_logs (
      old_input_price,
      new_input_price,
      old_output_price,
      new_output_price,
      old_markup_percentage,
      new_markup_percentage,
      change_reason
    ) VALUES (
      OLD.input_price_per_1k,
      NEW.input_price_per_1k,
      OLD.output_price_per_1k,
      NEW.output_price_per_1k,
      OLD.markup_percentage,
      NEW.markup_percentage,
      'Price configuration updated'
    );
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trigger_log_pricing_change
AFTER UPDATE ON public.api_pricing
FOR EACH ROW
EXECUTE FUNCTION public.log_pricing_change();

-- 更新updated_at触发器
CREATE TRIGGER update_api_pricing_updated_at
BEFORE UPDATE ON public.api_pricing
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();