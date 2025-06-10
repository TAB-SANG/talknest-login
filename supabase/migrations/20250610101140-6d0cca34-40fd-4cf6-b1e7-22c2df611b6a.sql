
-- 首先删除重复的character_usage记录，只保留最新的一条
WITH duplicates AS (
  SELECT id, 
         ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY updated_at DESC) as rn
  FROM public.character_usage
)
DELETE FROM public.character_usage 
WHERE id IN (
  SELECT id FROM duplicates WHERE rn > 1
);

-- 然后为character_usage表的user_id字段添加唯一约束
ALTER TABLE public.character_usage 
ADD CONSTRAINT character_usage_user_id_unique UNIQUE (user_id);
