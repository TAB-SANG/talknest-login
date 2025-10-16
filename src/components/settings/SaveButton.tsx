
import React from 'react';
import { Button } from '@/components/ui/button';
import { Save, RefreshCw } from 'lucide-react';

interface SaveButtonProps {
  onSave: () => Promise<void>;
  isSaving: boolean;
  isLoading: boolean;
}

const SaveButton = ({ onSave, isSaving, isLoading }: SaveButtonProps) => {
  return (
    <Button 
      onClick={onSave} 
      disabled={isLoading || isSaving}
      className="bg-purple-600 hover:bg-purple-700"
    >
      {isSaving ? (
        <>
          <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
          保存中...
        </>
      ) : (
        <>
          <Save className="mr-2 h-4 w-4" />
          保存设置
        </>
      )}
    </Button>
  );
};

export default SaveButton;
