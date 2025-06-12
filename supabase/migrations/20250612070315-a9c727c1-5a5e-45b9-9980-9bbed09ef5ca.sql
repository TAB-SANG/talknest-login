
-- 为profiles表添加已充值金额和代理编号字段
ALTER TABLE public.profiles 
ADD COLUMN total_recharged DECIMAL(10,2) DEFAULT 0.00,
ADD COLUMN assigned_agent_code VARCHAR(10) DEFAULT NULL;

-- 添加注释说明
COMMENT ON COLUMN public.profiles.total_recharged IS '用户总充值金额';
COMMENT ON COLUMN public.profiles.assigned_agent_code IS '分配给用户的代理编号';

-- 创建索引以便快速查询
CREATE INDEX idx_profiles_assigned_agent_code ON public.profiles(assigned_agent_code);
CREATE INDEX idx_profiles_total_recharged ON public.profiles(total_recharged);
