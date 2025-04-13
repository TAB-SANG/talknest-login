
/**
 * 扩展类型定义
 * 此文件包含Supabase类型系统中可能缺失的类型定义
 */

// 字符使用统计表接口
export interface CharacterUsage {
  id: string;
  user_id: string;
  total_characters: number;
  created_at: string;
  updated_at: string;
}

// 类型守卫函数，用于验证对象是否符合CharacterUsage接口
export function isCharacterUsage(obj: any): obj is CharacterUsage {
  return obj && 
         typeof obj.user_id === 'string' && 
         typeof obj.total_characters === 'number';
}
