/**
 * 全局Token刷新服务 - 避免多个组件重复启动定时器
 */

type TokenUpdateListener = (data: {
  totalTokens: number;
  tokenLimit: number;
  totalUsage: number;
  isLimitExceeded: boolean;
}) => void;

class TokenRefreshService {
  private listeners: Set<TokenUpdateListener> = new Set();
  private intervalId: number | null = null;
  private refreshCallback: (() => Promise<void>) | null = null;
  private isRefreshing = false;

  /**
   * 注册刷新回调函数（应该只被调用一次）
   */
  setRefreshCallback(callback: () => Promise<void>) {
    this.refreshCallback = callback;
  }

  /**
   * 订阅token更新事件
   */
  subscribe(listener: TokenUpdateListener) {
    this.listeners.add(listener);
    
    // 只启动一次定时器
    if (!this.intervalId && this.refreshCallback) {
      this.startInterval();
    }
    
    return () => {
      this.listeners.delete(listener);
      
      // 如果没有监听器了，停止定时器
      if (this.listeners.size === 0 && this.intervalId) {
        this.stopInterval();
      }
    };
  }

  /**
   * 通知所有监听器
   */
  notifyListeners(data: {
    totalTokens: number;
    tokenLimit: number;
    totalUsage: number;
    isLimitExceeded: boolean;
  }) {
    this.listeners.forEach(listener => listener(data));
  }

  /**
   * 手动触发刷新
   */
  async refresh() {
    if (this.isRefreshing || !this.refreshCallback) return;
    
    this.isRefreshing = true;
    try {
      await this.refreshCallback();
    } finally {
      this.isRefreshing = false;
    }
  }

  /**
   * 启动定时刷新（30秒一次）
   */
  private startInterval() {
    if (this.intervalId) return;
    
    console.log('🔄 启动全局Token刷新定时器（30秒间隔）');
    this.intervalId = window.setInterval(() => {
      console.log('⏰ 定时刷新token使用量');
      this.refresh();
    }, 30000);
  }

  /**
   * 停止定时刷新
   */
  private stopInterval() {
    if (this.intervalId) {
      console.log('⏹️ 停止全局Token刷新定时器');
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  /**
   * 清理所有监听器和定时器
   */
  cleanup() {
    this.stopInterval();
    this.listeners.clear();
    this.refreshCallback = null;
  }
}

// 导出单例
export const tokenRefreshService = new TokenRefreshService();
