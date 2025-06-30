
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { LoginLogo } from '@/components/login/LoginLogo';

const formSchema = z.object({
  displayName: z.string().min(2, {
    message: '显示名称至少需要2个字符',
  }),
});

export const ProfileForm = () => {
  const { user } = useAuth();
  const [isUpdating, setIsUpdating] = useState(false);
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      displayName: user?.displayName || '',
    },
    values: {
      displayName: user?.displayName || '',
    },
  });
  
  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    if (!user) return;
    
    try {
      setIsUpdating(true);
      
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
        <div className="relative">
          <div className="transform scale-75">
            <LoginLogo />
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
                  <FormLabel className="text-base">显示名称</FormLabel>
                  <FormControl>
                    <Input {...field} className="h-11" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="space-y-2">
            <FormLabel htmlFor="email" className="text-base">邮箱</FormLabel>
            <Input
              id="email"
              value={user?.email || ''}
              disabled
              className="bg-muted h-11"
            />
          </div>
          
          <Button 
            type="submit" 
            disabled={isUpdating}
            className="w-full h-11 mt-4"
          >
            {isUpdating ? '更新中...' : '更新资料'}
          </Button>
        </form>
      </Form>
    </div>
  );
};
