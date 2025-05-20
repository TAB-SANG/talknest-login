
import * as React from "react"
import { ChevronRight, ChevronLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface SidebarSimpleProps {
  children: React.ReactNode;
  title?: string;
  className?: string;
  defaultExpanded?: boolean;
  onExpandChange?: (expanded: boolean) => void;
}

const SidebarSimple = ({
  children,
  title = "Sidebar",
  className,
  defaultExpanded = true,
  onExpandChange
}: SidebarSimpleProps) => {
  const [isExpanded, setIsExpanded] = React.useState(defaultExpanded);
  
  const toggleSidebar = React.useCallback(() => {
    const newState = !isExpanded;
    setIsExpanded(newState);
    if (onExpandChange) {
      onExpandChange(newState);
    }
  }, [isExpanded, onExpandChange]);
  
  return (
    <div className={cn(
      `border-l transition-all ${isExpanded ? 'w-72' : 'w-10'} h-full flex flex-col bg-background`,
      className
    )}>
      <div className="p-2 border-b flex items-center justify-between">
        {isExpanded && <h3 className="text-sm font-medium">{title}</h3>}
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={toggleSidebar}
          className="h-8 w-8"
        >
          {isExpanded ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </Button>
      </div>
      
      {isExpanded && (
        <div className="overflow-y-auto flex-1">
          {children}
        </div>
      )}
    </div>
  );
};

const SidebarHeader = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn("flex justify-between items-center p-3 border-b", className)}
    {...props}
  />
);

const SidebarContent = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn("flex-1 overflow-auto", className)}
    {...props}
  />
);

const SidebarFooter = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn("p-3 border-t", className)}
    {...props}
  />
);

export { SidebarSimple, SidebarHeader, SidebarContent, SidebarFooter };
