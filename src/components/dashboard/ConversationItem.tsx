
import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Check, X, Edit2, Trash2 } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Conversation } from '@/contexts/ApiContext';

interface ConversationItemProps {
  conversation: Conversation;
  isActive: boolean;
  onSelect: (id: string) => void;
  onEdit: (id: string, title: string) => void;
  onDelete: (id: string) => void;
}

const ConversationItem: React.FC<ConversationItemProps> = ({ 
  conversation, 
  isActive, 
  onSelect, 
  onEdit, 
  onDelete 
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedTitle, setEditedTitle] = useState(conversation.title);
  const editInputRef = useRef<HTMLInputElement>(null);

  const handleStartEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsEditing(true);
    setEditedTitle(conversation.title);
    // 使用setTimeout确保在DOM更新后聚焦
    setTimeout(() => {
      if (editInputRef.current) {
        editInputRef.current.focus();
      }
    }, 0);
  };

  const handleCancelEdit = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setIsEditing(false);
  };

  const handleSaveEdit = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (editedTitle.trim()) {
      onEdit(conversation.id, editedTitle);
      setIsEditing(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSaveEdit();
    } else if (e.key === 'Escape') {
      handleCancelEdit();
    }
  };

  return (
    <div className="flex items-center group">
      {isEditing ? (
        <div className="flex items-center w-full space-x-1">
          <Input
            ref={editInputRef}
            value={editedTitle}
            onChange={(e) => setEditedTitle(e.target.value)}
            className="h-8 text-sm bg-white/80 focus:bg-white transition-colors input-3d"
            onKeyDown={handleKeyDown}
          />
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-6 w-6 hover:bg-green-100 hover:text-green-600 transition-colors button-3d" 
            onClick={handleSaveEdit}
          >
            <Check className="h-3 w-3" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-6 w-6 hover:bg-red-100 hover:text-red-600 transition-colors button-3d" 
            onClick={handleCancelEdit}
          >
            <X className="h-3 w-3" />
          </Button>
        </div>
      ) : (
        <>
          <Button
            variant="ghost"
            className={`flex-1 justify-start text-left truncate relative overflow-hidden transition-all ${
              isActive 
                ? 'bg-gradient-to-r from-purple-100 to-purple-50 text-purple-700 dark:from-purple-800/30 dark:to-purple-900/20 dark:text-purple-200 card-3d' 
                : 'hover:bg-purple-50 dark:hover:bg-purple-900/20'
            }`}
            onClick={() => onSelect(conversation.id)}
          >
            <span className="truncate">{conversation.title}</span>
            {isActive && (
              <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-purple-500"></div>
            )}
          </Button>
          
          <div className="hidden group-hover:flex items-center">
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-6 w-6 hover:bg-blue-100 hover:text-blue-600 transition-colors button-3d" 
              onClick={handleStartEdit}
            >
              <Edit2 className="h-3 w-3" />
            </Button>
            
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-6 w-6 hover:bg-red-100 hover:text-red-600 transition-colors button-3d"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent className="card-3d">
                <AlertDialogHeader>
                  <AlertDialogTitle>确认删除对话</AlertDialogTitle>
                  <AlertDialogDescription>
                    您确定要删除该对话吗？此操作无法撤销。
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel className="button-3d">取消</AlertDialogCancel>
                  <AlertDialogAction 
                    onClick={() => onDelete(conversation.id)}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90 button-3d"
                  >
                    删除
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </>
      )}
    </div>
  );
};

export default ConversationItem;
