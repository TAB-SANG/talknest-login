
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useEffect, useState } from 'react';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const { user, isLoading, isAuthenticated } = useAuth();
  const location = useLocation();
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [networkQuality, setNetworkQuality] = useState<'good' | 'poor' | 'unknown'>('unknown');
  
  // 持续检查网络连接状态
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    
    // 检测网络质量
    const checkNetworkQuality = async () => {
      try {
        const startTime = Date.now();
        await fetch('https://fsbrmyqvzfbndwtkiugd.supabase.co/auth/v1/health', { 
          method: 'HEAD',
          cache: 'no-store'
        });
        const latency = Date.now() - startTime;
        
        // 设置网络质量标准: 小于1000ms为良好
        setNetworkQuality(latency < 1000 ? 'good' : 'poor');
      } catch (error) {
        setNetworkQuality('poor');
      }
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    // 初始检查网络质量
    checkNetworkQuality();
    
    // 每30秒检查一次网络质量
    const intervalId = setInterval(checkNetworkQuality, 30000);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      clearInterval(intervalId);
    };
  }, []);
  
  if (!isOnline) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4">
        <div className="text-center max-w-md">
          <h2 className="text-2xl font-bold text-red-600 mb-4">网络连接已断开</h2>
          <p className="mb-4">您必须保持网络连接才能使用本应用。请检查您的网络设置并重试。</p>
          <Button 
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
          >
            重新连接
          </Button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
        <p className="mt-4 text-gray-600">正在加载...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    // 将用户重定向到登录页面，并记住他们想要去的位置
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }
  
  // 网络质量警告
  if (networkQuality === 'poor') {
    return (
      <>
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-4 fixed top-4 right-4 z-50 shadow-md">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-yellow-700">
                网络连接质量不佳，可能会影响应用体验
              </p>
            </div>
          </div>
        </div>
        {children}
      </>
    );
  }

  return <>{children}</>;
};

export default ProtectedRoute;
