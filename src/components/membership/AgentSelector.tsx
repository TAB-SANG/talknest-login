
import React from 'react';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Agent } from '@/hooks/useMembership';

interface AgentSelectorProps {
  agentCode: string;
  setAgentCode: (value: string) => void;
  agents: Agent[];
}

export const AgentSelector = ({ agentCode, setAgentCode, agents }: AgentSelectorProps) => {
  return (
    <div>
      <Label htmlFor="agent-select">选择代理 <span className="text-red-500">*</span></Label>
      <Select value={agentCode} onValueChange={setAgentCode} required>
        <SelectTrigger id="agent-select" className="mt-1">
          <SelectValue placeholder="选择代理" />
        </SelectTrigger>
        <SelectContent className="max-h-[300px]">
          {agents.map((agent) => (
            <SelectItem key={agent.code} value={agent.code}>
              {agent.name} ({agent.code})
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};
