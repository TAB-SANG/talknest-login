-- 为小说章节添加position字段来支持排序（如果还没有的话）
-- 检查是否已经有position字段，如果没有则添加
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'novel_chapters' 
        AND column_name = 'position'
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.novel_chapters 
        ADD COLUMN position integer DEFAULT 0;
        
        -- 为现有章节设置位置
        UPDATE public.novel_chapters 
        SET position = row_number() OVER (PARTITION BY novel_id ORDER BY created_at);
    END IF;
END $$;

-- 添加卷管理支持
CREATE TABLE IF NOT EXISTS public.novel_volumes (
    id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    novel_id uuid NOT NULL,
    title text NOT NULL,
    position integer NOT NULL DEFAULT 0,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);

-- 为章节表添加volume_id字段来关联卷
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'novel_chapters' 
        AND column_name = 'volume_id'
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.novel_chapters 
        ADD COLUMN volume_id uuid;
    END IF;
END $$;

-- 启用卷表的RLS
ALTER TABLE public.novel_volumes ENABLE ROW LEVEL SECURITY;

-- 创建卷表的RLS策略
CREATE POLICY "用户可以查看自己小说的卷" 
ON public.novel_volumes 
FOR SELECT 
USING (EXISTS (
    SELECT 1 FROM novels 
    WHERE novels.id = novel_volumes.novel_id 
    AND novels.user_id = auth.uid()
));

CREATE POLICY "用户可以创建自己小说的卷" 
ON public.novel_volumes 
FOR INSERT 
WITH CHECK (EXISTS (
    SELECT 1 FROM novels 
    WHERE novels.id = novel_volumes.novel_id 
    AND novels.user_id = auth.uid()
));

CREATE POLICY "用户可以更新自己小说的卷" 
ON public.novel_volumes 
FOR UPDATE 
USING (EXISTS (
    SELECT 1 FROM novels 
    WHERE novels.id = novel_volumes.novel_id 
    AND novels.user_id = auth.uid()
));

CREATE POLICY "用户可以删除自己小说的卷" 
ON public.novel_volumes 
FOR DELETE 
USING (EXISTS (
    SELECT 1 FROM novels 
    WHERE novels.id = novel_volumes.novel_id 
    AND novels.user_id = auth.uid()
));

-- 创建更新时间触发器
CREATE TRIGGER update_novel_volumes_updated_at
    BEFORE UPDATE ON public.novel_volumes
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();