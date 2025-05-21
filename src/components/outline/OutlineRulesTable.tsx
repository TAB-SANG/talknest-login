
import React from 'react';
import { 
  Table, 
  TableHeader, 
  TableRow, 
  TableHead, 
  TableBody, 
  TableCell 
} from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { OutlineRule } from '@/types/outline';

interface OutlineRulesTableProps {
  rules: OutlineRule[];
  height?: string;
}

const OutlineRulesTable: React.FC<OutlineRulesTableProps> = ({ 
  rules, 
  height = "calc(100vh-250px)" 
}) => {
  return (
    <ScrollArea className={`h-[${height}]`}>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[250px]">规则名称</TableHead>
            <TableHead>参数</TableHead>
            <TableHead className="w-[450px]">说明</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rules.map((rule, index) => (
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
              <TableCell>{rule.explanation}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </ScrollArea>
  );
};

export default OutlineRulesTable;
