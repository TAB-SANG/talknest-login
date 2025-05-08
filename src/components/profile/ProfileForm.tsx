
import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useAuth } from '@/hooks/useAuth';
import { User, Camera, Check } from 'lucide-react';

const formSchema = z.object({
  displayName: z.string().min(2, {
    message: '显示名称至少需要2个字符',
  }),
});

export const ProfileForm = () => {
  const { user } = useAuth();
  const [isUpdating, setIsUpdating] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [successTimeout, setSuccessTimeout] = useState<number | null>(null);
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      displayName: user?.displayName || '',
    },
    values: {
      displayName: user?.displayName || '',
    },
  });
  
  // Clean up the timeout when the component unmounts or when isSuccess changes
  useEffect(() => {
    return () => {
      if (successTimeout) {
        clearTimeout(successTimeout);
      }
    };
  }, [successTimeout]);

  // Effect to update form values when user data changes
  useEffect(() => {
    if (user?.displayName) {
      form.setValue('displayName', user.displayName);
    }
  }, [user, form]);
  
  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    if (!user) {
      toast.error('请先登录');
      return;
    }
    
    try {
      setIsUpdating(true);
      setIsSuccess(false);
      
      const { error } = await supabase.auth.updateUser({
        data: {
          display_name: values.displayName,
        }
      });
      
      if (error) {
        throw error;
      }
      
      // 更新数据库中的profile
      const { error: profileError } = await supabase
        .from('profiles')
        .update({ display_name: values.displayName })
        .eq('id', user.id);
      
      if (profileError) {
        throw profileError;
      }
      
      toast.success('个人资料已更新');
      setIsSuccess(true);
      
      // 3秒后重置成功状态，并存储timeout ID以便清理
      const timeoutId = window.setTimeout(() => {
        setIsSuccess(false);
        setSuccessTimeout(null);
      }, 3000);
      
      setSuccessTimeout(timeoutId);
      
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('更新个人资料失败，请重试');
    } finally {
      setIsUpdating(false);
    }
  };
  
  return (
    <div className="space-y-8">
      <div className="flex justify-center">
        <div className="relative group">
          <div className="relative">
            <Avatar className="h-32 w-32 border-4 border-white shadow-xl ring-2 ring-primary/20">
              <AvatarImage src={user?.avatarUrl} alt={user?.displayName} />
              <AvatarFallback className="bg-gradient-to-br from-primary-400 to-primary-600 text-2xl font-bold text-white">
                {user?.displayName?.slice(0, 2).toUpperCase() || <User className="h-12 w-12" />}
              </AvatarFallback>
            </Avatar>
            <span className="absolute bottom-0 right-1 w-6 h-6 bg-green-500 border-2 border-white rounded-full"></span>
          </div>
          <div className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity cursor-pointer">
            <div className="bg-white/90 rounded-full p-2 shadow-lg">
              <Camera className="h-5 w-5 text-primary" />
            </div>
          </div>
        </div>
      </div>
      
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="space-y-4">
            <FormField
              control={form.control}
              name="displayName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base font-medium text-gray-800">显示名称</FormLabel>
                  <FormControl>
                    <Input 
                      {...field} 
                      className="h-12 bg-slate-50 border-slate-200 focus:border-primary/50 focus:ring focus:ring-primary/20 transition-all shadow-sm" 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="space-y-2">
            <FormLabel htmlFor="email" className="text-base font-medium text-gray-800">邮箱</FormLabel>
            <Input
              id="email"
              value={user?.email || ''}
              disabled
              className="h-12 bg-slate-100/50 border-slate-200 text-slate-500 shadow-inner"
            />
            <p className="text-xs text-muted-foreground mt-1">邮箱地址不可修改，用于账号登录</p>
          </div>
          
          <Button 
            type="submit" 
            disabled={isUpdating || isSuccess}
            className={cn(
              "w-full h-12 mt-6 font-medium text-white transition-all duration-500",
              isSuccess 
                ? "bg-green-500 hover:bg-green-600" 
                : "bg-gradient-to-r from-primary to-primary-700 hover:shadow-lg hover:shadow-primary/20"
            )}
          >
            {isUpdating ? (
              <span className="flex items-center gap-2">
                <span className="h-4 w-4 border-2 border-white/30 border-t-white/90 rounded-full animate-spin"></span>
                更新中...
              </span>
            ) : isSuccess ? (
              <span className="flex items-center gap-2">
                <Check className="h-5 w-5" />
                已更新
              </span>
            ) : (
              '更新资料'
            )}
          </Button>
        </form>
      </Form>
    </div>
  );
};
