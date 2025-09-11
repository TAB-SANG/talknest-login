-- Create daily writing statistics table
CREATE TABLE public.daily_writing_stats (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  date DATE NOT NULL,
  characters INTEGER NOT NULL DEFAULT 0,
  target INTEGER NOT NULL DEFAULT 3000,
  completed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, date)
);

-- Create writing goals table
CREATE TABLE public.writing_goals (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE,
  daily_target INTEGER NOT NULL DEFAULT 3000,
  weekly_target INTEGER NOT NULL DEFAULT 21000,
  monthly_target INTEGER NOT NULL DEFAULT 90000,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on both tables
ALTER TABLE public.daily_writing_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.writing_goals ENABLE ROW LEVEL SECURITY;

-- RLS policies for daily_writing_stats
CREATE POLICY "Users can view their own daily stats" 
ON public.daily_writing_stats 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own daily stats" 
ON public.daily_writing_stats 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own daily stats" 
ON public.daily_writing_stats 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own daily stats" 
ON public.daily_writing_stats 
FOR DELETE 
USING (auth.uid() = user_id);

-- RLS policies for writing_goals
CREATE POLICY "Users can view their own goals" 
ON public.writing_goals 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own goals" 
ON public.writing_goals 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own goals" 
ON public.writing_goals 
FOR UPDATE 
USING (auth.uid() = user_id);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_daily_writing_stats_updated_at
BEFORE UPDATE ON public.daily_writing_stats
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_writing_goals_updated_at
BEFORE UPDATE ON public.writing_goals
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();