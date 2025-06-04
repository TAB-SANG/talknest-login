
import React, { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { FileText, PlusCircle, Loader2, ChevronDown, ChevronUp, Upload, Download } from 'lucide-react';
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
  fileName: string;
  loading: boolean;
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onRuleAdd: () => void;
  onRuleUpdate: (rule: OutlineRule) => void;
  onRuleDelete: (ruleId: string) => void;
  onImport: () => void;
  onExport: () => void;
  onGenerate: () => void;
}

const OutlineRuleTable: React.FC<OutlineRuleTableProps> = ({
  rules,
  fileName,
  loading,
  currentPage,
  totalPages,
  onPageChange,
  onRuleAdd,
  onRuleUpdate,
  onRuleDelete,
  onImport,
  onExport,
  onGenerate
}) => {
  const [expandedRules, setExpandedRules] = useState<Record<string, boolean>>({});

  const toggleRule = (ruleId: string) => {
    setExpandedRules(prev => ({
      ...prev,
      [ruleId]: !prev[ruleId]
    }));
  };

  return (
    <div className="bg-white dark:bg-background rounded-lg shadow overflow-hidden">
      <div className="flex justify-between items-center p-4 border-b">
        <div>
          <h3 className="text-lg font-semibold">大纲规则库</h3>
          {fileName && (
            <p className="text-sm text-muted-foreground mt-1">
              当前文件: {fileName}
            </p>
          )}
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline"
            size="sm"
            onClick={onImport}
            className="gap-1"
          >
            <Upload className="h-4 w-4" />
            导入
          </Button>
          
          <Button 
            variant="outline"
            size="sm"
            onClick={onExport}
            className="gap-1"
            disabled={rules.length === 0}
          >
            <Download className="h-4 w-4" />
            导出
          </Button>
          
          <Button 
            variant="outline"
            size="sm"
            onClick={onRuleAdd}
            className="gap-1"
          >
            <PlusCircle className="h-4 w-4" />
            添加规则
          </Button>
          
          <Button 
            variant="default"
            size="sm"
            onClick={onGenerate}
            className="gap-1"
            disabled={rules.length === 0}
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
              <TableHead className="w-[200px]">规则名称</TableHead>
              <TableHead className="w-[150px]">参数</TableHead>
              <TableHead className="w-[300px]">规则说明</TableHead>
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
                    onClick={onRuleAdd}
                  >
                    添加第一条规则
                  </Button>
                </TableCell>
              </TableRow>
            ) : (
              rules.map((rule) => (
                <React.Fragment key={rule.id}>
                  <TableRow className="cursor-pointer" onClick={() => toggleRule(rule.id)}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        {expandedRules[rule.id] ? (
                          <ChevronUp className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                        {rule.rule_name}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {rule.parameters.map((param, i) => (
                          <span key={i} className="inline-block px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-md text-xs">
                            {param}
                          </span>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell className="max-w-[300px] truncate">
                      {rule.explanation}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={(e) => {
                            e.stopPropagation();
                            onRuleUpdate(rule);
                          }}
                        >
                          编辑
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={(e) => {
                            e.stopPropagation();
                            onRuleDelete(rule.id);
                          }}
                          className="text-destructive hover:text-destructive"
                        >
                          删除
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                  {expandedRules[rule.id] && (
                    <TableRow>
                      <TableCell colSpan={4} className="bg-muted/50 p-0">
                        <div className="p-4 space-y-3">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <h4 className="text-sm font-medium text-muted-foreground mb-1">用处</h4>
                              <p className="text-sm">{rule.purpose || "未设置"}</p>
                            </div>
                            <div>
                              <h4 className="text-sm font-medium text-muted-foreground mb-1">内容</h4>
                              <p className="text-sm">{rule.content || "未设置"}</p>
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <h4 className="text-sm font-medium text-muted-foreground mb-1">章节周期</h4>
                              <p className="text-sm">{rule.chapter_cycle || "未设置"}</p>
                            </div>
                            <div>
                              <h4 className="text-sm font-medium text-muted-foreground mb-1">放置位置</h4>
                              <p className="text-sm">{rule.placement || "未设置"}</p>
                            </div>
                          </div>
                          <div>
                            <h4 className="text-sm font-medium text-muted-foreground mb-1">如何吸引读者</h4>
                            <p className="text-sm">{rule.reader_attraction || "未设置"}</p>
                          </div>
                          <div>
                            <h4 className="text-sm font-medium text-muted-foreground mb-1">适用小说类别</h4>
                            <p className="text-sm">{rule.novel_types || "未设置"}</p>
                          </div>
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </React.Fragment>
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
