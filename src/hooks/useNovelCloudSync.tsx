
import { useState } from 'react';
import { Novel } from '@/types/novel';
import { toast } from 'sonner';

export function useNovelCloudSync() {
  const [selectedNovels, setSelectedNovels] = useState<string[]>([]);

  const handleSelect = (novelId: string, checked: boolean) => {
    if (checked) {
      setSelectedNovels([...selectedNovels, novelId]);
    } else {
      setSelectedNovels(selectedNovels.filter(id => id !== novelId));
    }
  };

  const prepareUploadData = (novels: Novel[]) => {
    const uploadOptions = [
      {
        id: 'all_novels',
        label: '完整小说库',
        description: `包含所有${novels.length}部小说`,
        data: () => ({ novels, fileName: '完整小说库', totalNovels: novels.length }),
        subtype: 'complete'
      },
      ...novels.map(novel => ({
        id: novel.id,
        label: novel.title,
        description: `${novel.chapters?.length || 0}章节，${novel.chapters?.reduce((total, chapter) => total + (chapter.content?.length || 0), 0).toLocaleString() || 0}字`,
        data: () => ({ 
          novel: {
            ...novel,
            chapters: novel.chapters || [],
            summary: novel.summary || ''
          }, 
          fileName: novel.title 
        }),
        subtype: 'single'
      }))
    ];

    const selectedOptions = uploadOptions.filter(option => 
      selectedNovels.includes(option.id)
    );
    
    return {
      selectedCount: selectedOptions.length,
      novels: selectedOptions.reduce((acc, option) => ({
        ...acc,
        [option.id]: option.data()
      }), {}),
      summary: {
        optionsCount: selectedOptions.length,
        optionNames: selectedOptions.map(option => option.label)
      }
    };
  };

  const clearSelection = () => {
    setSelectedNovels([]);
  };

  return {
    selectedNovels,
    handleSelect,
    prepareUploadData,
    clearSelection
  };
}
