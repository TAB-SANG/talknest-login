import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

const TestLoginHelper = () => {
  const [testEmail, setTestEmail] = useState('test@example.com');
  const [testPassword, setTestPassword] = useState('123456');
  const { signup, login } = useAuth();

  const createTestUser = async () => {
    try {
      await signup(testEmail, testPassword);
      toast.success('测试用户创建成功！');
    } catch (error) {
      console.error('创建测试用户失败:', error);
    }
  };

  const loginTestUser = async () => {
    try {
      await login(testEmail, testPassword);
      toast.success('测试登录成功！');
    } catch (error) {
      console.error('测试登录失败:', error);
    }
  };

  return (
    <Card className="fixed bottom-4 right-4 w-80 z-50 bg-white shadow-lg">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm">测试登录助手</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div>
          <Input
            type="email"
            placeholder="测试邮箱"
            value={testEmail}
            onChange={(e) => setTestEmail(e.target.value)}
            className="text-sm"
          />
        </div>
        <div>
          <Input
            type="password"
            placeholder="测试密码"
            value={testPassword}
            onChange={(e) => setTestPassword(e.target.value)}
            className="text-sm"
          />
        </div>
        <div className="flex gap-2">
          <Button size="sm" onClick={createTestUser} className="flex-1">
            创建测试用户
          </Button>
          <Button size="sm" onClick={loginTestUser} className="flex-1">
            测试登录
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default TestLoginHelper;