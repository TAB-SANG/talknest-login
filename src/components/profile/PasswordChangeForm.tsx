
import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { Loader2 } from 'lucide-react';

// 密码重置模式的表单验证规则
const passwordResetSchema = z.object({
  newPassword: z.string().min(6, {
    message: '新密码至少需要6个字符',
  }),
  confirmPassword: z.string().min(6, {
    message: '确认密码至少需要6个字符',
  }),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: '两次输入的密码不一致',
  path: ['confirmPassword'],
});

// 密码修改模式的表单验证规则
const passwordChangeSchema = z.object({
  currentPassword: z.string().min(6, {
    message: '当前密码至少需要6个字符',
  }),
  newPassword: z.string().min(6, {
    message: '新密码至少需要6个字符',
  }),
  confirmPassword: z.string().min(6, {
    message: '确认密码至少需要6个字符',
  }),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: '两次输入的密码不一致',
  path: ['confirmPassword'],
});

// 为每个表单定义类型
type PasswordResetFormValues = z.infer<typeof passwordResetSchema>;
type PasswordChangeFormValues = z.infer<typeof passwordChangeSchema>;

interface PasswordChangeFormProps {
  isPasswordReset?: boolean;
}

export const PasswordChangeForm = ({ isPasswordReset = false }: PasswordChangeFormProps) => {
  const [isComplete, setIsComplete] = useState(false);
  
  // 密码重置模式的表单
  const resetForm = useForm<PasswordResetFormValues>({
    resolver: zodResolver(passwordResetSchema),
    defaultValues: {
      newPassword: '',
      confirmPassword: '',
    },
  });
  
  // 密码修改模式的表单
  const changeForm = useForm<PasswordChangeFormValues>({
    resolver: zodResolver(passwordChangeSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });
  
  // 根据当前模式选择使用的表单
  const form = isPasswordReset ? resetForm : changeForm;
  const { isSubmitting } = form.formState;

  // 如果是密码重置模式，自动聚焦到新密码输入框
  useEffect(() => {
    if (isPasswordReset) {
      const newPasswordInput = document.querySelector('input[name="newPassword"]');
      if (newPasswordInput) {
        (newPasswordInput as HTMLInputElement).focus();
      }
    }
  }, [isPasswordReset]);
  
  const onSubmit = async (values: PasswordResetFormValues | PasswordChangeFormValues) => {
    try {
      const { newPassword } = values;
      
      const { error } = await supabase.auth.updateUser({ 
        password: newPassword 
      });
      
      if (error) {
        if (error.message.includes('Token expired')) {
          toast.error('重置链接已过期，请重新请求密码重置');
        } else {
          toast.error('修改密码失败: ' + error.message);
        }
        throw error;
      }
      
      toast.success('密码已成功更新');
      form.reset();
      setIsComplete(true);
      
      // 如果是密码重置模式，2秒后重置状态
      if (isPasswordReset) {
        setTimeout(() => {
          setIsComplete(false);
        }, 2000);
      }
    } catch (error) {
      console.error('修改密码失败:', error);
    }
  };
  
  return (
    <div className="space-y-6">
      {isComplete ? (
        <div className="py-4 bg-green-50 rounded-md text-center">
          <p className="text-green-600">密码已成功更新</p>
          {isPasswordReset && <p className="text-green-600 mt-2">您现在可以使用新密码登录</p>}
        </div>
      ) : (
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {!isPasswordReset && (
              <FormField
                control={changeForm.control}
                name="currentPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>当前密码</FormLabel>
                    <FormControl>
                      <Input type="password" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
            
            <FormField
              control={form.control}
              name="newPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>新密码</FormLabel>
                  <FormControl>
                    <Input type="password" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="confirmPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>确认新密码</FormLabel>
                  <FormControl>
                    <Input type="password" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <Button type="submit" disabled={isSubmitting} className="w-full">
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  更新中...
                </>
              ) : isPasswordReset ? '设置新密码' : '更新密码'}
            </Button>
            
            {isPasswordReset && (
              <p className="text-xs text-gray-500 text-center mt-2">
                此链接仅一次有效，成功设置密码后需重新登录
              </p>
            )}
          </form>
        </Form>
      )}
    </div>
  );
};
