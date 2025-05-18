
/**
 * 文件系统API支持检查工具
 */
export class FileSystemSupport {
  /**
   * 检查浏览器是否支持File System Access API
   */
  static isSupported(): boolean {
    return 'showDirectoryPicker' in window && 
           'showSaveFilePicker' in window && 
           'showOpenFilePicker' in window;
  }

  /**
   * 存储目录访问授权状态
   */
  static saveDirectoryPermissionState(granted: boolean): void {
    if (granted) {
      localStorage.setItem('novel-directory-granted', 'true');
    } else {
      localStorage.removeItem('novel-directory-granted');
    }
  }

  /**
   * 获取目录访问授权状态
   */
  static getDirectoryPermissionState(): boolean {
    return localStorage.getItem('novel-directory-granted') === 'true';
  }
}
