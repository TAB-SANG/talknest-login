import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { SimpleRule } from '@/types/simpleRule';
import { Edit, Trash2 } from 'lucide-react';

interface SimpleRuleCardProps {
  rule: SimpleRule;
  onEdit: (rule: SimpleRule) => void;
  onDelete: (rule: SimpleRule) => void;
}

const SimpleRuleCard = ({ rule, onEdit, onDelete }: SimpleRuleCardProps) => {
  return (
    <Card className="hover:bg-muted/50 transition-colors">
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <h3 className="font-medium text-sm mb-2 text-foreground">
              {rule.name}
            </h3>
            <p className="text-xs text-muted-foreground line-clamp-3 leading-relaxed">
              {rule.content}
            </p>
          </div>
          
          <div className="flex gap-1 flex-shrink-0">
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onEdit(rule);
              }}
              className="h-8 w-8 p-0"
            >
              <Edit className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(rule);
              }}
              className="h-8 w-8 p-0 hover:bg-destructive/10 hover:text-destructive"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
        
        <div className="flex items-center justify-between mt-3 pt-3 border-t">
          <span className="text-xs text-muted-foreground">
            {new Date(rule.createdAt).toLocaleDateString('zh-CN')}
          </span>
          <span className="text-xs px-2 py-1 bg-primary/10 text-primary rounded">
            {rule.type === 'outline' ? '大纲' : rule.type === 'detailed' ? '细纲' : '章纲'}
          </span>
        </div>
      </CardContent>
    </Card>
  );
};

export default SimpleRuleCard;