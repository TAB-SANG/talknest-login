import React from 'react';
import { Loader2, CheckCircle, Circle, XCircle } from 'lucide-react';
import { LoadingStep } from '@/hooks/novel/useContinueWriting';

interface LoadingStepsDisplayProps {
  steps: LoadingStep[];
}

const LoadingStepsDisplay: React.FC<LoadingStepsDisplayProps> = ({ steps }) => {
  const getStepIcon = (status: LoadingStep['status']) => {
    switch (status) {
      case 'loading':
        return <Loader2 className="h-4 w-4 animate-spin text-primary transition-all duration-300" />;
      case 'success':
        return <CheckCircle className="h-4 w-4 text-green-500 animate-scale-in transition-all duration-300" />;
      case 'skipped':
        return <Circle className="h-4 w-4 text-muted-foreground transition-all duration-300" />;
      case 'error':
        return <XCircle className="h-4 w-4 text-destructive animate-scale-in transition-all duration-300" />;
      default:
        return <Circle className="h-4 w-4 text-muted-foreground/50 transition-all duration-300" />;
    }
  };

  const getStepTextColor = (status: LoadingStep['status']) => {
    switch (status) {
      case 'loading':
        return 'text-primary font-medium';
      case 'success':
        return 'text-foreground';
      case 'skipped':
        return 'text-muted-foreground';
      case 'error':
        return 'text-destructive font-medium';
      default:
        return 'text-muted-foreground/50';
    }
  };

  return (
    <div className="space-y-2 py-2">
      {steps.map((step, index) => (
        <div
          key={step.id}
          className="flex items-center gap-3 px-1 py-1 animate-fade-in transition-all duration-300"
          style={{ animationDelay: `${index * 50}ms` }}
        >
          <div className="flex-shrink-0 transition-transform duration-300">
            {getStepIcon(step.status)}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className={`text-sm transition-colors duration-300 ${getStepTextColor(step.status)}`}>
                {step.name}
              </span>
              {step.details && (
                <span className="text-xs text-muted-foreground animate-fade-in transition-opacity duration-300">
                  {step.details}
                </span>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default LoadingStepsDisplay;
