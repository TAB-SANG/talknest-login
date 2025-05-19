
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export type CachedUserProfile = {
  id: string;
  displayName: string | null;
  email: string | null;
  avatarUrl: string | null;
  isVip: boolean;
  vipExpiry: string | null;
  membershipTier: string | null;
  userCode: string | null;
  isAgent: boolean | null;
  agentCode: string | null;
  cachedAt: string;
};

export class UserCacheService {
  private static CACHE_KEY = 'user_profile_cache';
  private static SESSION_KEY = 'user_session_cache';
  private static SYNC_INTERVAL = 5 * 60 * 1000; // 5分钟

  /**
   * 获取用户缓存数据
   */
  static getCachedProfile(): CachedUserProfile | null {
    try {
      const cachedData = localStorage.getItem(this.CACHE_KEY);
      if (!cachedData) return null;
      
      return JSON.parse(cachedData);
    } catch (error) {
      console.error('读取用户缓存失败:', error);
      return null;
    }
  }

  /**
   * 保存用户数据到本地缓存
   */
  static cacheUserProfile(userData: CachedUserProfile): void {
    try {
      userData.cachedAt = new Date().toISOString();
      localStorage.setItem(this.CACHE_KEY, JSON.stringify(userData));
    } catch (error) {
      console.error('缓存用户数据失败:', error);
    }
  }

  /**
   * 保存会话状态
   */
  static cacheSession(session: any): void {
    try {
      localStorage.setItem(this.SESSION_KEY, JSON.stringify({
        refreshToken: session?.refresh_token,
        accessToken: session?.access_token,
        expiresAt: session?.expires_at,
        savedAt: new Date().toISOString()
      }));
    } catch (error) {
      console.error('缓存会话数据失败:', error);
    }
  }

  /**
   * 从本地缓存获取用户会话
   */
  static getCachedSession(): any {
    try {
      const cachedSession = localStorage.getItem(this.SESSION_KEY);
      if (!cachedSession) return null;
      
      return JSON.parse(cachedSession);
    } catch (error) {
      console.error('读取会话缓存失败:', error);
      return null;
    }
  }

  /**
   * 清除用户缓存
   */
  static clearCache(): void {
    localStorage.removeItem(this.CACHE_KEY);
    localStorage.removeItem(this.SESSION_KEY);
  }

  /**
   * 从服务器同步用户数据
   * @returns 同步是否成功
   */
  static async syncProfileFromServer(userId: string): Promise<boolean> {
    try {
      // 从Supabase获取最新用户资料
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (error) {
        console.error('同步用户资料失败:', error);
        return false;
      }

      if (profile) {
        // 获取用户身份信息
        const { data: { user } } = await supabase.auth.getUser();
        
        if (user) {
          // 保存到本地缓存
          this.cacheUserProfile({
            id: profile.id,
            displayName: profile.display_name,
            email: user.email,
            avatarUrl: profile.avatar_url,
            isVip: profile.is_vip || false,
            vipExpiry: profile.vip_expiry,
            membershipTier: profile.membership_tier,
            userCode: profile.user_code,
            isAgent: profile.is_agent || false,
            agentCode: profile.agent_code,
            cachedAt: new Date().toISOString()
          });
          return true;
        }
      }
      return false;
    } catch (error) {
      console.error('同步用户资料失败:', error);
      return false;
    }
  }

  /**
   * 初始化周期性同步
   */
  static initPeriodicSync(userId: string): number {
    return window.setInterval(() => {
      if (navigator.onLine) {
        this.syncProfileFromServer(userId).then(success => {
          if (success) {
            console.log('用户资料后台同步成功');
          }
        });
      }
    }, this.SYNC_INTERVAL);
  }

  /**
   * 停止周期性同步
   */
  static stopPeriodicSync(intervalId: number): void {
    if (intervalId) {
      window.clearInterval(intervalId);
    }
  }

  /**
   * 检查缓存是否过期
   */
  static isCacheExpired(cachedAt: string, maxAgeMs: number = 24 * 60 * 60 * 1000): boolean {
    const cachedTime = new Date(cachedAt).getTime();
    const now = new Date().getTime();
    return (now - cachedTime) > maxAgeMs;
  }
}
