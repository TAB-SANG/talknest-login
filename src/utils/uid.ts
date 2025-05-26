
/**
 * 生成UUID v4格式的唯一标识符
 */
export function uid(): string {
  // 生成符合UUID v4规范的字符串
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

/**
 * 生成带前缀的唯一标识符（保持向后兼容）
 */
export function generateId(prefix: string = ''): string {
  if (prefix) {
    return `${prefix}-${uid()}`;
  }
  return uid();
}

/**
 * 验证是否为有效的UUID格式
 */
export function isValidUUID(uuid: string): boolean {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
}
