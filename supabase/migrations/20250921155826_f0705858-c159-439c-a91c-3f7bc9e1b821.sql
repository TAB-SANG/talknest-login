-- 只添加存储配额字段，跳过已存在的表和策略
DO $$
BEGIN
    -- 添加存储配额字段到 profiles 表
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='profiles' AND column_name='storage_quota') THEN
        ALTER TABLE public.profiles ADD COLUMN storage_quota BIGINT DEFAULT 1048576; -- 1MB = 1048576 bytes
    END IF;

    -- 添加已使用存储字段
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='profiles' AND column_name='storage_used') THEN
        ALTER TABLE public.profiles ADD COLUMN storage_used BIGINT DEFAULT 0;
    END IF;
END $$;