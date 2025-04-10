
/**
 * 生成唯一ID的函数
 * @returns 唯一ID字符串
 */
export const uid = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
};
