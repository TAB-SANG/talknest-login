import React, { useState, useEffect } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { FileText } from 'lucide-react';
import { GenerationSettings } from '@/types/generation';
import { ImitationService, ImitationFile } from '@/services/ImitationService';
import { MaterialService, MaterialFile } from '@/services/MaterialService';
import LibraryFileMultiSelector, { LibraryType } from './LibraryFileMultiSelector';

interface GenerationConfigDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  settings: GenerationSettings;
  onSettingsChange: (settings: Partial<GenerationSettings>) => void;
}

const GenerationConfigDrawer: React.FC<GenerationConfigDrawerProps> = ({
  open,
  onOpenChange,
  settings,
  onSettingsChange
}) => {
  const [fileSelectorOpen, setFileSelectorOpen] = useState(false);
  const [currentLibraryType, setCurrentLibraryType] = useState<LibraryType>('imitation');
  const [imitationFiles, setImitationFiles] = useState<ImitationFile[]>([]);
  const [materialFiles, setMaterialFiles] = useState<MaterialFile[]>([]);

  // 加载文件列表
  useEffect(() => {
    if (open) {
      setImitationFiles(ImitationService.getAllFiles());
      setMaterialFiles(MaterialService.getAllFiles());
    }
  }, [open]);

  const handleImitationToggle = (checked: boolean) => {
    if (checked) {
      // 打开文件选择对话框
      setCurrentLibraryType('imitation');
      setFileSelectorOpen(true);
    } else {
      // 关闭时清空选择
      onSettingsChange({ 
        enableImitationReading: false,
        selectedImitationFileIds: []
      });
    }
  };

  const handleMaterialToggle = (checked: boolean) => {
    if (checked) {
      // 打开文件选择对话框
      setCurrentLibraryType('material');
      setFileSelectorOpen(true);
    } else {
      // 关闭时清空选择
      onSettingsChange({ 
        enableMaterialReading: false,
        selectedMaterialFileIds: []
      });
    }
  };

  const handleFileSelectionChange = (fileIds: string[]) => {
    if (currentLibraryType === 'imitation') {
      onSettingsChange({
        enableImitationReading: fileIds.length > 0,
        selectedImitationFileIds: fileIds
      });
    } else {
      onSettingsChange({
        enableMaterialReading: fileIds.length > 0,
        selectedMaterialFileIds: fileIds
      });
    }
  };

  const getSelectedFileNames = (fileIds: string[], fileList: Array<{id: string; name: string}>) => {
    return fileIds
      .map(id => fileList.find(f => f.id === id)?.name)
      .filter(Boolean) as string[];
  };

  return (
    <>
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-xl overflow-y-auto">
        <SheetHeader>
          <SheetTitle>续写配置</SheetTitle>
          <SheetDescription>
            调整续写参数以获得最佳效果
          </SheetDescription>
        </SheetHeader>

        <ScrollArea className="h-[calc(100vh-120px)] pr-4">
          <div className="space-y-6 py-6">
            {/* 基础配置 */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold">基础设置</h3>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>续写字数</Label>
                  <span className="text-sm text-muted-foreground">
                    {settings.continueWordCount}字
                  </span>
                </div>
                <Slider
                  min={1000}
                  max={5000}
                  step={100}
                  value={[settings.continueWordCount]}
                  onValueChange={([value]) =>
                    onSettingsChange({ continueWordCount: value })
                  }
                />
                <p className="text-xs text-muted-foreground">
                  设置每次续写生成的目标字数
                </p>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>字数误差范围</Label>
                  <span className="text-sm text-muted-foreground">
                    ±{settings.continueWordMargin}字
                  </span>
                </div>
                <Slider
                  min={100}
                  max={500}
                  step={50}
                  value={[settings.continueWordMargin]}
                  onValueChange={([value]) =>
                    onSettingsChange({ continueWordMargin: value })
                  }
                />
                <p className="text-xs text-muted-foreground">
                  允许实际生成字数在目标字数上下浮动的范围
                </p>
              </div>
            </div>

            <Separator />

            {/* 内容读取配置 */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold">内容读取设置</h3>

              {/* 是否读取大纲 */}
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label>读取大纲</Label>
                  <p className="text-xs text-muted-foreground">
                    读取同名大纲文件作为写作参考
                  </p>
                </div>
                <Switch
                  checked={settings.enableOutlineReading}
                  onCheckedChange={(checked) =>
                    onSettingsChange({ enableOutlineReading: checked })
                  }
                />
              </div>

              {/* 向前读取章节内容 */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>向前读取章节内容</Label>
                  <span className="text-sm text-muted-foreground">
                    {settings.continueReadPreviousChapters}章
                  </span>
                </div>
                <Slider
                  min={0}
                  max={5}
                  step={1}
                  value={[settings.continueReadPreviousChapters]}
                  onValueChange={([value]) =>
                    onSettingsChange({ continueReadPreviousChapters: value })
                  }
                />
                <p className="text-xs text-muted-foreground">
                  读取前N章的完整内容，用于保持风格连贯（0-5章）
                </p>
              </div>

              {/* 向前读取章纲 */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>向前读取章纲</Label>
                  <span className="text-sm text-muted-foreground">
                    {settings.continueReadPreviousChapterOutlines}章
                  </span>
                </div>
                <Slider
                  min={0}
                  max={10}
                  step={1}
                  value={[settings.continueReadPreviousChapterOutlines]}
                  onValueChange={([value]) =>
                    onSettingsChange({ continueReadPreviousChapterOutlines: value })
                  }
                />
                <p className="text-xs text-muted-foreground">
                  读取前N章的章纲，了解前文情节概要（0-10章）
                </p>
              </div>

              {/* 向后读取章纲 */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>向后读取章纲</Label>
                  <span className="text-sm text-muted-foreground">
                    {settings.continueReadNextChapterOutlines}章
                  </span>
                </div>
                <Slider
                  min={0}
                  max={10}
                  step={1}
                  value={[settings.continueReadNextChapterOutlines]}
                  onValueChange={([value]) =>
                    onSettingsChange({ continueReadNextChapterOutlines: value })
                  }
                />
                <p className="text-xs text-muted-foreground">
                  读取后N章的章纲，把握后续情节走向（0-10章）
                </p>
              </div>

              {/* 向前读取摘要 */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>向前读取摘要</Label>
                  <span className="text-sm text-muted-foreground">
                    {settings.continueReadPreviousSummaries}章
                  </span>
                </div>
                <Slider
                  min={0}
                  max={10}
                  step={1}
                  value={[settings.continueReadPreviousSummaries]}
                  onValueChange={([value]) =>
                    onSettingsChange({ continueReadPreviousSummaries: value })
                  }
                />
                <p className="text-xs text-muted-foreground">
                  读取前N章的摘要，快速了解前情（0-10章）
                </p>
              </div>
            </div>

            <Separator />

            {/* 外部素材配置（仅开关，暂不实现文件选择） */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold">外部素材设置</h3>

              {/* 读取仿写库 */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label>读取仿写库</Label>
                    <p className="text-xs text-muted-foreground">
                      参考仿写库中的风格示例
                    </p>
                  </div>
                  <Switch
                    checked={settings.enableImitationReading}
                    onCheckedChange={handleImitationToggle}
                  />
                </div>
                
                {settings.enableImitationReading && settings.selectedImitationFileIds.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">
                        已选择 {settings.selectedImitationFileIds.length} 个文件
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setCurrentLibraryType('imitation');
                          setFileSelectorOpen(true);
                        }}
                      >
                        重新选择
                      </Button>
                    </div>
                    <div className="space-y-1">
                      {getSelectedFileNames(settings.selectedImitationFileIds, imitationFiles)
                        .slice(0, 3)
                        .map((name, idx) => (
                          <div key={idx} className="flex items-center gap-2 text-xs">
                            <FileText className="h-3 w-3 text-muted-foreground" />
                            <span className="truncate">{name}</span>
                          </div>
                        ))}
                      {settings.selectedImitationFileIds.length > 3 && (
                        <p className="text-xs text-muted-foreground">
                          ...还有 {settings.selectedImitationFileIds.length - 3} 个文件
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* 读取素材库 */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label>读取素材库</Label>
                    <p className="text-xs text-muted-foreground">
                      使用素材库中的写作素材
                    </p>
                  </div>
                  <Switch
                    checked={settings.enableMaterialReading}
                    onCheckedChange={handleMaterialToggle}
                  />
                </div>
                
                {settings.enableMaterialReading && settings.selectedMaterialFileIds.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">
                        已选择 {settings.selectedMaterialFileIds.length} 个文件
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setCurrentLibraryType('material');
                          setFileSelectorOpen(true);
                        }}
                      >
                        重新选择
                      </Button>
                    </div>
                    <div className="space-y-1">
                      {getSelectedFileNames(settings.selectedMaterialFileIds, materialFiles)
                        .slice(0, 3)
                        .map((name, idx) => (
                          <div key={idx} className="flex items-center gap-2 text-xs">
                            <FileText className="h-3 w-3 text-muted-foreground" />
                            <span className="truncate">{name}</span>
                          </div>
                        ))}
                      {settings.selectedMaterialFileIds.length > 3 && (
                        <p className="text-xs text-muted-foreground">
                          ...还有 {settings.selectedMaterialFileIds.length - 3} 个文件
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <Separator />

            {/* 高级配置 */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold">高级设置</h3>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>最大上下文Token</Label>
                  <span className="text-sm text-muted-foreground">
                    {settings.maxContextTokens}
                  </span>
                </div>
                <Slider
                  min={10000}
                  max={50000}
                  step={1000}
                  value={[settings.maxContextTokens]}
                  onValueChange={([value]) =>
                    onSettingsChange({ maxContextTokens: value })
                  }
                />
                <p className="text-xs text-muted-foreground">
                  限制发送给AI的上下文总量，避免超出模型限制
                </p>
              </div>

              <div className="space-y-3">
                <Label>自定义提示词（可选）</Label>
                <Textarea
                  placeholder="例如：注意保持主角性格的冷静特点，适当增加环境描写..."
                  value={settings.customPrompt || ''}
                  onChange={(e) =>
                    onSettingsChange({ customPrompt: e.target.value })
                  }
                  rows={4}
                  className="resize-none"
                />
                <p className="text-xs text-muted-foreground">
                  添加自定义要求，AI会在续写时参考这些指示
                </p>
              </div>
            </div>
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>

    {/* 文件选择对话框 */}
    <LibraryFileMultiSelector
      open={fileSelectorOpen}
      onOpenChange={setFileSelectorOpen}
      libraryType={currentLibraryType}
      selectedFileIds={
        currentLibraryType === 'imitation'
          ? settings.selectedImitationFileIds
          : settings.selectedMaterialFileIds
      }
      onSelectionChange={handleFileSelectionChange}
      files={
        currentLibraryType === 'imitation'
          ? imitationFiles.map(f => ({ id: f.id, name: f.name, createdAt: f.createdAt }))
          : materialFiles.map(f => ({ id: f.id, name: f.name, createdAt: f.createdAt }))
      }
    />
    </>
  );
};

export default GenerationConfigDrawer;
