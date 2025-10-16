
import React, { useState } from "react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";
import OutlineSidebar from "./OutlineSidebar";
import { OutlineFile } from "@/types/outline";

/**
 * 只在移动端显示，点击浮动按钮弹出大纲侧边栏。
 */
interface Props {
  files: OutlineFile[];
  selectedFileId: string | null;
  onFileSelect: (id: string) => void;
  onDeleteLocal: (id: string) => void;
  onDeleteCloud: (id: string) => Promise<void>;
  onRename: (id: string, newName: string) => void;
  onUpdate?: () => void;
}

const OutlineSidebarSheetButton: React.FC<Props> = (props) => {
  const [open, setOpen] = useState(false);

  // 移动端 Sheet 弹出主按钮(页面右下角)
  return (
    <div>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button 
            variant="default"
            size="icon"
            className="fixed z-50 bottom-5 right-5 shadow-lg rounded-full p-0 w-14 h-14 flex items-center justify-center md:hidden"
            aria-label="大纲文件库"
          >
            <Menu className="w-7 h-7" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="max-w-[85vw] w-[340px] p-0 pt-2">
          <OutlineSidebar
            {...props}
          />
        </SheetContent>
      </Sheet>
    </div>
  );
};

export default OutlineSidebarSheetButton;
