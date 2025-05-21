
import React, { useEffect } from 'react';
import { ImportContextType } from '../types';

interface ImportDialogTriggerProps {
  setImportTarget: (type: ImportContextType) => void;
  setIsOpen: (open: boolean) => void;
}

const ImportDialogTrigger: React.FC<ImportDialogTriggerProps> = ({
  setImportTarget,
  setIsOpen
}) => {
  useEffect(() => {
    const trigger = document.getElementById('import-panel-trigger');
    if (trigger) {
      const originalClick = trigger.onclick;
      trigger.onclick = () => {
        // 从自定义事件属性中读取目标类型
        const targetAttr = trigger.getAttribute('data-target') as ImportContextType;
        if (targetAttr) {
          setImportTarget(targetAttr);
        }
        setIsOpen(true);
      };
      
      return () => {
        trigger.onclick = originalClick;
      };
    }
  }, [setImportTarget, setIsOpen]);

  return null; // 这个组件不渲染任何内容，只负责处理事件
};

export default ImportDialogTrigger;
