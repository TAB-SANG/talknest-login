
import React from 'react';
import { Button } from '@/components/ui/button';

interface Props {
  email: string;
  setEmail: (v: string) => void;
  isProcessing: boolean;
  resetEmailSent: boolean;
  onSubmit: (e: React.FormEvent) => void;
  onBack: () => void;
}

const ResetPasswordBlock: React.FC<Props> = ({
  email,
  setEmail,
  isProcessing,
  resetEmailSent,
  onSubmit,
  onBack,
}) => {
  if (resetEmailSent) {
    return (
      <div className="py-8 text-center">
        <div className="mb-4 bg-green-50 p-4 rounded-xl shadow">
          <p className="text-green-600 font-semibold">重置密码链接已发送至您的邮箱。</p>
          <p className="text-green-500 mt-2">请检查邮箱，包括垃圾邮件文件夹。</p>
        </div>
        <p className="text-xs text-gray-400 mt-2 mb-4">
          链接 24 小时内有效。未收到邮件可重试或检查垃圾箱。
        </p>
        <Button
          variant="outline"
          className="mt-2 w-full rounded-lg"
          onClick={onBack}
        >
          返回登录
        </Button>
      </div>
    );
  }
  return (
    <form onSubmit={onSubmit} className="space-y-7">
      <div>
        <label className="block text-[15px] font-medium text-gray-700 mb-1">邮箱地址</label>
        <input
          type="email"
          placeholder="请输入您的邮箱"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
          className="h-12 rounded-xl border-gray-200 shadow-sm focus:border-primary-400 transition w-full"
        />
      </div>
      <Button
        type="submit"
        className="w-full h-12 rounded-xl text-base font-semibold bg-primary-700 hover:bg-primary-800 transition"
        disabled={isProcessing}
      >
        {isProcessing ? <>发送中...</> : '发送重置链接'}
      </Button>
      <div className="mt-1 text-center">
        <Button
          variant="ghost"
          type="button"
          onClick={onBack}
          className="flex items-center justify-center text-gray-500 hover:text-primary-700 w-full"
        >
          返回登录
        </Button>
      </div>
    </form>
  );
};

export default ResetPasswordBlock;
