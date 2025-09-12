-- Add new fields to ai_settings table for enhanced AI prompt management
ALTER TABLE public.ai_settings 
ADD COLUMN IF NOT EXISTS polish_prompt TEXT DEFAULT '',
ADD COLUMN IF NOT EXISTS polish_context TEXT DEFAULT '',
ADD COLUMN IF NOT EXISTS is_developer_mode BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS is_debug_mode BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS system_prompts JSONB DEFAULT '{
  "writing": "",
  "summary": "",
  "outline": "",
  "tags": "",
  "polish": ""
}'::jsonb;