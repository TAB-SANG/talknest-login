
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { CheckCircle, AlertCircle, Lightbulb } from 'lucide-react';
import { GuideSection } from '@/data/softwareGuide';

interface GuideDisplayProps {
  guides: GuideSection[];
  compact?: boolean;
}

export function GuideDisplay({ guides, compact = false }: GuideDisplayProps) {
  if (guides.length === 0) return null;

  return (
    <div className="space-y-4">
      {guides.map((guide) => (
        <Card key={guide.id} className="w-full">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">{guide.title}</CardTitle>
              <Badge variant="outline">{guide.steps.length}个步骤</Badge>
            </div>
            <p className="text-sm text-muted-foreground">{guide.description}</p>
          </CardHeader>
          
          <CardContent className="space-y-4">
            {/* 操作步骤 */}
            <div>
              <h4 className="font-medium mb-3 flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                操作步骤
              </h4>
              <div className="space-y-3">
                {guide.steps.map((step, index) => (
                  <div key={step.step} className="flex gap-3">
                    <div className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-medium">
                      {step.step}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-sm">{step.title}</p>
                      <p className="text-xs text-muted-foreground mt-1">{step.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 使用技巧 */}
            {guide.tips && guide.tips.length > 0 && (
              <>
                <Separator />
                <div>
                  <h4 className="font-medium mb-3 flex items-center gap-2">
                    <Lightbulb className="h-4 w-4 text-yellow-500" />
                    使用技巧
                  </h4>
                  <div className="space-y-2">
                    {guide.tips.map((tip, index) => (
                      <div key={index} className="flex gap-2">
                        <div className="w-1 h-1 bg-yellow-400 rounded-full mt-2 flex-shrink-0" />
                        <p className="text-xs text-muted-foreground">{tip}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* 常见问题 */}
            {guide.commonIssues && guide.commonIssues.length > 0 && (
              <>
                <Separator />
                <div>
                  <h4 className="font-medium mb-3 flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 text-orange-500" />
                    常见问题
                  </h4>
                  <div className="space-y-3">
                    {guide.commonIssues.map((issue, index) => (
                      <div key={index} className="bg-orange-50 rounded-lg p-3">
                        <p className="text-xs font-medium text-orange-800 mb-1">
                          问题: {issue.problem}
                        </p>
                        <p className="text-xs text-orange-700">
                          解决方案: {issue.solution}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
