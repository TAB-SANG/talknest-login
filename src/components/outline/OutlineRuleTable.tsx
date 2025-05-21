
import React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { FileText, PlusCircle, Loader2 } from 'lucide-react';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { OutlineRule } from '@/types/outline';
import { ScrollArea } from '@/components/ui/scroll-area';

interface OutlineRuleTableProps {
  rules: OutlineRule[];
  loading: boolean;
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onEdit: (rule: OutlineRule) => void;
  onDelete: (ruleName: string) => void;
  onCreate: () => void;
  onGenerate: () => void;
}

const OutlineRuleTable: React.FC<OutlineRuleTableProps> = ({
  rules,
  loading,
  currentPage,
  totalPages,
  onPageChange,
  onEdit,
  onDelete,
  onCreate,
  onGenerate
}) => {
  return (
    <div className="bg-white dark:bg-background rounded-lg shadow overflow-hidden">
      <div className="flex justify-between p-4 border-b">
        <h3 className="text-lg font-semibold purple-gradient-text">大纲规则列表</h3>
        <div className="flex gap-2">
          <Button 
            variant="outline"
            size="sm"
            onClick={onCreate}
            className="gap-1 button-3d"
          >
            <PlusCircle className="h-4 w-4" />
            添加规则
          </Button>
          
          <Button 
            variant="default"
            size="sm"
            onClick={onGenerate}
            className="gap-1 button-3d bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700"
          >
            <FileText className="h-4 w-4" />
            生成大纲
          </Button>
        </div>
      </div>
      
      <ScrollArea className="h-[600px]">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[250px]">规则名称</TableHead>
              <TableHead className="w-[200px]">参数</TableHead>
              <TableHead>规则说明</TableHead>
              <TableHead className="w-[120px] text-right">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-10">
                  <div className="flex justify-center">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                  </div>
                  <div className="mt-2">加载中...</div>
                </TableCell>
              </TableRow>
            ) : rules.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-10">
                  <FileText className="mx-auto h-12 w-12 text-muted-foreground opacity-50" />
                  <div className="mt-2 text-lg">没有找到大纲规则</div>
                  <Button 
                    variant="outline" 
                    className="mt-4"
                    onClick={onCreate}
                  >
                    添加第一条规则
                  </Button>
                </TableCell>
              </TableRow>
            ) : (
              rules.map((rule, index) => (
                <TableRow key={index}>
                  <TableCell className="font-medium">{rule.rule_name}</TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-2">
                      {rule.parameters.map((param, i) => (
                        <span key={i} className="inline-block px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-md text-xs">
                          {param}
                        </span>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell className="max-w-[400px] truncate">
                    {rule.explanation}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => onEdit(rule)}
                      >
                        编辑
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => onDelete(rule.rule_name)}
                        className="text-destructive hover:text-destructive"
                      >
                        删除
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </ScrollArea>
      
      {/* Pagination */}
      {totalPages > 1 && (
        <div className="py-4 px-2 border-t">
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious 
                  onClick={() => onPageChange(Math.max(1, currentPage - 1))}
                  className={currentPage === 1 ? "pointer-events-none opacity-50" : ""}
                />
              </PaginationItem>
              
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const pageOffset = Math.max(0, currentPage - 3);
                const pageNum = i + 1 + pageOffset;
                if (pageNum > totalPages) return null;
                
                return (
                  <PaginationItem key={pageNum}>
                    <PaginationLink
                      isActive={currentPage === pageNum}
                      onClick={() => onPageChange(pageNum)}
                    >
                      {pageNum}
                    </PaginationLink>
                  </PaginationItem>
                );
              })}
              
              {totalPages > 5 && currentPage < totalPages - 2 && (
                <PaginationItem>
                  <span className="px-2">...</span>
                </PaginationItem>
              )}
              
              {totalPages > 5 && currentPage < totalPages - 1 && (
                <PaginationItem>
                  <PaginationLink onClick={() => onPageChange(totalPages)}>
                    {totalPages}
                  </PaginationLink>
                </PaginationItem>
              )}
              
              <PaginationItem>
                <PaginationNext 
                  onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
                  className={currentPage === totalPages ? "pointer-events-none opacity-50" : ""}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}
    </div>
  );
};

export default OutlineRuleTable;
