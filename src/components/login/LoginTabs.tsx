
import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import PasswordInput from './PasswordInput';

interface LoginTabsProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  email: string;
  password: string;
  setEmail: (v: string) => void;
  setPassword: (v: string) => void;
  showPassword: boolean;
  setShowPassword: (v: boolean) => void;
  isProcessing: boolean;
  mainColor: string;
  mainColorHover: string;
  mainTextColor: string;
  handleSignIn: (e: React.FormEvent) => void;
  handleSignUp: (e: React.FormEvent) => void;
  setIsForgotPassword: (v: boolean) => void;
}

const LoginTabs: React.FC<LoginTabsProps> = ({
  activeTab,
  setActiveTab,
  email,
  password,
  setEmail,
  setPassword,
  showPassword,
  setShowPassword,
  isProcessing,
  mainColor,
  mainColorHover,
  mainTextColor,
  handleSignIn,
  handleSignUp,
  setIsForgotPassword,
}) => {
  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
      <TabsList className="flex p-1 bg-[#f2edff] rounded-2xl gap-4 mb-7 shadow-inner justify-center">
        <TabsTrigger
          value="login"
          className={`flex-1 font-bold text-base py-2 rounded-lg data-[state=active]:bg-white data-[state=active]:${mainTextColor} data-[state=active]:shadow-xl transition`}
        >
          登录
        </TabsTrigger>
        <TabsTrigger
          value="register"
          className={`flex-1 font-bold text-base py-2 rounded-lg data-[state=active]:bg-white data-[state=active]:${mainTextColor} data-[state=active]:shadow-xl transition`}
        >
          注册
        </TabsTrigger>
      </TabsList>
      <TabsContent value="login">
        <div className="text-center mb-8">
          <h1 className="text-[26px] font-bold text-gray-800 leading-relaxed tracking-wide">
            每一页故事
          </h1>
          <p className="text-[18px] font-medium text-gray-600 mt-1 italic">
            都是通往自由的脚步！
          </p>
        </div>
        <form onSubmit={handleSignIn} className="space-y-7">
          <div>
            <label className="block text-[15px] font-medium text-gray-700 mb-1">邮箱地址</label>
            <input
              type="email"
              placeholder="请输入邮箱"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="h-12 rounded-xl border-gray-200 shadow-sm focus:border-[#8a4fff] bg-gray-50 w-full px-4"
            />
          </div>
          <div>
            <label className="block text-[15px] font-medium text-gray-700 mb-1">密码</label>
            <PasswordInput
              value={password}
              onChange={e => setPassword(e.target.value)}
              show={showPassword}
              setShow={setShowPassword}
              placeholder="请输入密码"
              required
            />
          </div>
          <Button
            type="submit"
            className={`w-full h-12 text-base font-bold rounded-2xl shadow-md transition ${mainColor} ${mainColorHover}`}
            disabled={isProcessing}
          >
            {isProcessing ? (
              <><Loader2 className="mr-2 h-4 w-4 animate-spin" />登录中...</>
            ) : '登 录'}
          </Button>
        </form>
        <div className="flex justify-between items-center mt-7">
          <Button
            variant="link"
            type="button"
            onClick={() => setIsForgotPassword(true)}
            className="text-sm px-0"
            style={{ color: '#8a4fff' }}
          >
            忘记密码?
          </Button>
          <Button
            variant="ghost"
            type="button"
            onClick={() => setActiveTab('register')}
            className="px-0 text-sm text-gray-400 hover:text-[#8a4fff]"
          >
            注册新账号
          </Button>
        </div>
      </TabsContent>
      <TabsContent value="register">
        <div className="text-center mb-8">
          <h1 className="text-[26px] font-bold text-gray-800 leading-relaxed tracking-wide">
            每一页故事
          </h1>
          <p className="text-[18px] font-medium text-gray-600 mt-1 italic">
            都是通往自由的脚步！
          </p>
        </div>
        <form onSubmit={handleSignUp} className="space-y-7">
          <div>
            <label className="block text-[15px] font-medium text-gray-700 mb-1">邮箱地址</label>
            <input
              type="email"
              placeholder="请输入邮箱"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="h-12 rounded-xl border-gray-200 shadow-sm focus:border-[#8a4fff] bg-gray-50 w-full px-4"
            />
            <p className="text-xs text-gray-400 mt-1">支持 QQ、163、126 等主流邮箱</p>
          </div>
          <div>
            <label className="block text-[15px] font-medium text-gray-700 mb-1">密码</label>
            <PasswordInput
              value={password}
              onChange={e => setPassword(e.target.value)}
              show={showPassword}
              setShow={setShowPassword}
              placeholder="请设置登录密码"
              required
            />
            <p className="text-xs text-gray-400 mt-1">密码长度不能少于6位</p>
          </div>
          <Button
            type="submit"
            className={`w-full h-12 text-base font-bold rounded-2xl shadow-md transition ${mainColor} ${mainColorHover}`}
            disabled={isProcessing}
          >
            {isProcessing ? (
              <><Loader2 className="mr-2 h-4 w-4 animate-spin" />注册中...</>
            ) : '注 册'}
          </Button>
          <p className="text-xs text-gray-400 text-center mt-3">注册即视为同意我们的服务条款和隐私政策</p>
        </form>
        <div className="flex justify-end items-center mt-7">
          <Button
            variant="ghost"
            type="button"
            onClick={() => setActiveTab('login')}
            className="px-0 text-sm text-gray-400 hover:text-[#8a4fff]"
          >
            返回登录
          </Button>
        </div>
      </TabsContent>
    </Tabs>
  );
};

export default LoginTabs;
