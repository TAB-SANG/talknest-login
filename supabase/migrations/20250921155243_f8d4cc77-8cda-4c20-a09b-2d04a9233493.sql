-- 创建云端文件表
CREATE TABLE IF NOT EXISTS public.cloud_files (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  subtype TEXT,
  content JSONB NOT NULL,
  size INTEGER NOT NULL DEFAULT 0,
  user_id UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 启用 RLS
ALTER TABLE public.cloud_files ENABLE ROW LEVEL SECURITY;

-- 创建 RLS 策略
CREATE POLICY "Users can view their own cloud files" 
ON public.cloud_files 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own cloud files" 
ON public.cloud_files 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own cloud files" 
ON public.cloud_files 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own cloud files" 
ON public.cloud_files 
FOR DELETE 
USING (auth.uid() = user_id);

-- 创建触发器更新 updated_at
CREATE TRIGGER update_cloud_files_updated_at
BEFORE UPDATE ON public.cloud_files
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- 添加存储配额字段到 profiles 表
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS storage_quota BIGINT DEFAULT 1048576; -- 1MB = 1048576 bytes

-- 添加已使用存储字段
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS storage_used BIGINT DEFAULT 0;

-- 创建函数检查存储配额
CREATE OR REPLACE FUNCTION public.check_storage_quota()
RETURNS TRIGGER AS $$
DECLARE
  current_usage BIGINT;
  user_quota BIGINT;
BEGIN
  -- 获取用户当前存储配额和使用量
  SELECT storage_quota, storage_used INTO user_quota, current_usage
  FROM public.profiles
  WHERE id = NEW.user_id;
  
  -- 检查是否超出配额
  IF (current_usage + NEW.size) > user_quota THEN
    RAISE EXCEPTION '存储空间不足，当前使用: %KB, 配额: %KB', 
      ROUND(current_usage::NUMERIC / 1024, 2), 
      ROUND(user_quota::NUMERIC / 1024, 2);
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 创建触发器在插入文件前检查配额
CREATE TRIGGER check_storage_quota_before_insert
BEFORE INSERT ON public.cloud_files
FOR EACH ROW
EXECUTE FUNCTION public.check_storage_quota();

-- 创建函数更新存储使用量
CREATE OR REPLACE FUNCTION public.update_storage_usage()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    -- 增加存储使用量
    UPDATE public.profiles
    SET storage_used = storage_used + NEW.size,
        updated_at = NOW()
    WHERE id = NEW.user_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    -- 减少存储使用量
    UPDATE public.profiles
    SET storage_used = GREATEST(0, storage_used - OLD.size),
        updated_at = NOW()
    WHERE id = OLD.user_id;
    RETURN OLD;
  ELSIF TG_OP = 'UPDATE' THEN
    -- 更新存储使用量
    UPDATE public.profiles
    SET storage_used = storage_used - OLD.size + NEW.size,
        updated_at = NOW()
    WHERE id = NEW.user_id;
    RETURN NEW;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- 创建触发器自动更新存储使用量
CREATE TRIGGER update_storage_usage_trigger
AFTER INSERT OR UPDATE OR DELETE ON public.cloud_files
FOR EACH ROW
EXECUTE FUNCTION public.update_storage_usage();

-- 创建索引优化查询性能
CREATE INDEX IF NOT EXISTS idx_cloud_files_user_id ON public.cloud_files(user_id);
CREATE INDEX IF NOT EXISTS idx_cloud_files_type ON public.cloud_files(type);
CREATE INDEX IF NOT EXISTS idx_cloud_files_updated_at ON public.cloud_files(updated_at DESC);