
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
import { FileText, PlusCircle, Loader2, ChevronDown, ChevronUp, Upload, Download, ChevronLeft, ChevronRight } from 'lucide-react';
//                                              ↑ 新增ChevronLeft/ChevronRight导入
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
import { useIsMobile } from '@/hooks/use-mobile';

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
  const isMobile = useIsMobile();
  const [expandedRules, setExpandedRules] = React.useState<Record<string, boolean>>({});

  const toggleRule = (ruleId: string) => {
    setExpandedRules(prev => ({
      ...prev,
      [ruleId]: !prev[ruleId]
    }));
  };

  if (isMobile) {
    return (
      <div>
        <div className="flex flex-col gap-2">
          <div className="flex flex-col gap-1 mb-2">
            <div className="text-base font-bold">大纲规则库</div>
            {fileName && (
              <div className="text-[11px] text-muted-foreground mb-0.5">
                当前文件: {fileName}
              </div>
            )}
            <div className="flex gap-1 flex-wrap text-xs">
              <Button size="sm" variant="outline" onClick={onImport} className="px-3 py-1">
                导入
              </Button>
              <Button size="sm" variant="outline" onClick={onExport} disabled={rules.length === 0} className="px-3 py-1">
                导出
              </Button>
              <Button size="sm" variant="outline" onClick={onRuleAdd} className="px-3 py-1">
                添加规则
              </Button>
              <Button size="sm" variant="default" onClick={onGenerate} disabled={rules.length === 0} className="px-3 py-1">
                生成大纲
              </Button>
            </div>
          </div>
          {loading ? (
            <div className="flex flex-col items-center py-10 text-muted-foreground">
              <Loader2 className="h-7 w-7 animate-spin mb-2" />
              <span className="text-sm">加载中...</span>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {rules.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="mx-auto h-8 w-8 text-muted-foreground mb-2" />
                  <div className="mb-3 text-xs text-muted-foreground">没有大纲规则</div>
                  <Button size="sm" variant="outline" onClick={onRuleAdd} className="px-4 py-1">
                    添加第一条规则
                  </Button>
                </div>
              ) : (
                rules.map(rule => (
                  <div key={rule.id} className="rounded-lg border p-2.5 bg-white dark:bg-background shadow-sm relative transition-shadow">
                    <div className="flex items-center justify-between mb-1" onClick={() => toggleRule(rule.id)}>
                      <div className="font-medium text-[15px] flex-1 truncate">{rule.rule_name}</div>
                      <Button variant="link" size="icon" className="h-6 w-6 px-0">
                        {expandedRules[rule.id] ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                      </Button>
                    </div>
                    {/* 参数 */}
                    <div className="flex gap-1 flex-wrap mt-0.5 text-[11px] text-purple-700 dark:text-purple-300 pb-1">
                      {rule.parameters.map((p, idx) =>
                        <span key={idx} className="px-1.5 py-0.5 bg-purple-100 dark:bg-purple-900/30 rounded">
                          {p}
                        </span>
                      )}
                    </div>
                    {expandedRules[rule.id] && (
                      <div className="p-2 rounded bg-gray-50 dark:bg-muted/50 mt-1 space-y-0.5 text-xs">
                        <div><span className="font-medium">说明：</span>{rule.explanation || '未设置'}</div>
                        <div><span className="font-medium">用处：</span>{rule.purpose || '未设置'}</div>
                        <div><span className="font-medium">内容：</span>{rule.content || '未设置'}</div>
                        <div><span className="font-medium">章节周期：</span>{rule.chapter_cycle || '未设置'}</div>
                        <div><span className="font-medium">放置位置：</span>{rule.placement || '未设置'}</div>
                        <div><span className="font-medium">如何吸引读者：</span>{rule.reader_attraction || '未设置'}</div>
                        <div><span className="font-medium">适用小说类别：</span>{rule.novel_types || '未设置'}</div>
                        <div className="flex gap-2 mt-2">
                          <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); onRuleUpdate(rule); }} className="h-7 px-2 text-xs">
                            编辑
                          </Button>
                          <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); onRuleDelete(rule.id); }} className="h-7 px-2 text-destructive text-xs">
                            删除
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
          {/* 移动端分页，简单箭头按钮 */}
          {totalPages > 1 && (
            <div className="py-2 flex justify-center items-center gap-2">
              <Button size="icon" variant="outline" disabled={currentPage === 1} onClick={() => onPageChange(Math.max(1, currentPage - 1))} className="h-7 w-7">
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-xs font-mono select-none">{currentPage} / {totalPages}</span>
              <Button size="icon" variant="outline" disabled={currentPage === totalPages} onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))} className="h-7 w-7">
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </div>
    );
  }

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
