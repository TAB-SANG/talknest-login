/**
 * 生成带副本后缀的文件名
 * 例如: "文件名" -> "文件名_1", "文件名_1" -> "文件名_2"
 */
export function generateCopyName(originalName: string, existingNames: string[]): string {
  if (!existingNames.includes(originalName)) {
    return originalName;
  }

  // 提取基础名称和已有的数字后缀
  const match = originalName.match(/^(.+?)(?:_(\d+))?$/);
  const baseName = match ? match[1] : originalName;
  
  // 找到所有匹配基础名称的文件，并提取其数字后缀
  const copyNumbers = existingNames
    .filter(name => name.startsWith(baseName))
    .map(name => {
      const numMatch = name.match(new RegExp(`^${baseName}_(\\d+)$`));
      return numMatch ? parseInt(numMatch[1], 10) : 0;
    })
    .filter(num => !isNaN(num));

  // 如果没有副本，从1开始
  if (copyNumbers.length === 0) {
    return `${baseName}_1`;
  }

  // 找到最大的数字后缀，加1
  const maxNumber = Math.max(...copyNumbers);
  return `${baseName}_${maxNumber + 1}`;
}

/**
 * 检查名称是否已存在
 */
export function checkNameExists(name: string, existingNames: string[]): boolean {
  return existingNames.includes(name);
}
