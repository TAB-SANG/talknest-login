
import React from 'react';
import { Novel } from '@/contexts/NovelContext';

interface NovelSelectorProps {
  novels: Novel[];
  selectedNovelId: string | null;
  onNovelSelect: (id: string) => void;
}

const NovelSelector = ({ novels, selectedNovelId, onNovelSelect }: NovelSelectorProps) => {
  return (
    <div className="grid grid-cols-4 items-center gap-4">
      <label htmlFor="novel" className="text-right">
        选择小说
      </label>
      <select
        id="novel"
        className="col-span-3 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
        value={selectedNovelId || ''}
        onChange={(e) => onNovelSelect(e.target.value)}
      >
        <option value="">-- 请选择小说 --</option>
        {novels.map(novel => (
          <option key={novel.id} value={novel.id}>{novel.title}</option>
        ))}
      </select>
    </div>
  );
};

export default NovelSelector;
